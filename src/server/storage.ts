import { Firestore, Timestamp } from '@google-cloud/firestore';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { WorkspaceState } from '../types/domain.ts';

export const DEFAULT_FIRESTORE_PROJECT_ID = 'careeros-fb18b';
export const DEFAULT_FIRESTORE_DATABASE_ID = '(default)';

export const SAFE_USER_ID_RE = /^usr_[a-zA-Z0-9_-]{8,40}$/;
export const SAFE_AVATAR_FILE_RE = /^avatar_[a-zA-Z0-9_-]{8,80}\.(png|jpg|webp)$/;
export const SAFE_TOKEN_HASH_RE = /^[a-f0-9]{64}$/;

// Firestore single-document limit is 1 MiB; keep inline avatar payloads well below it
export const AVATAR_INLINE_MAX_BYTES = 700 * 1024;
export const AVATAR_CHUNK_SIZE_BYTES = 512 * 1024;

export interface StoredAccount {
  id: string;
  email: string;
  name: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt?: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface StoredAvatar {
  filename: string;
  userId: string;
  contentType: 'image/png' | 'image/jpeg' | 'image/webp';
  data: Buffer;
  createdAt: string;
}

export type StorageBackendType = 'firestore' | 'local-file';
export type PublicStorageMode = 'firestore' | 'local-development';

export interface StorageHealthInfo {
  ok: boolean;
  backend: StorageBackendType;
  storageMode: PublicStorageMode;
  projectId: string | null;
  errorCode?: string | number;
  message?: string;
}

export interface CareerOSStorage {
  readonly backend: StorageBackendType;
  readonly storageMode: PublicStorageMode;
  readonly workspaceProvider: 'firestore' | 'local-api';
  readonly projectId: string | null;

  hasAnyAccount(): Promise<boolean>;
  findAccountByEmail(email: string): Promise<StoredAccount | null>;
  findAccountById(userId: string): Promise<StoredAccount | null>;
  createAccountWithWorkspace(
    account: StoredAccount,
    initialWorkspace: WorkspaceState
  ): Promise<void>;
  updateAccountName(userId: string, name: string): Promise<void>;

  createSession(session: StoredSession): Promise<void>;
  getActiveSession(tokenHash: string): Promise<StoredSession | null>;
  deleteSession(tokenHash: string): Promise<void>;

  /** Pure read — never creates or overwrites a workspace document. */
  getWorkspace(userId: string): Promise<WorkspaceState | null>;
  saveWorkspace(userId: string, state: WorkspaceState): Promise<void>;

  saveAvatar(avatar: StoredAvatar): Promise<void>;
  getAvatar(filename: string): Promise<StoredAvatar | null>;
  deleteAvatar(filename: string): Promise<void>;

  checkHealth(): Promise<StorageHealthInfo>;
}

export class DuplicateEmailError extends Error {
  public readonly statusCode = 409;
  public readonly code = 'EMAIL_ALREADY_EXISTS';

  constructor(message = 'An account with this email already exists. Please log in instead.') {
    super(message);
    this.name = 'DuplicateEmailError';
  }
}

export class InvalidStorageIdError extends Error {
  public readonly statusCode = 400;
  public readonly code = 'INVALID_IDENTIFIER';

  constructor(message = 'Invalid storage identifier.') {
    super(message);
    this.name = 'InvalidStorageIdError';
  }
}

export class StorageOperationError extends Error {
  public readonly operation: string;
  public readonly backend: StorageBackendType;
  public readonly projectId: string | null;
  public readonly grpcCode?: number | string;
  public readonly statusCode: number;
  public readonly publicCode: string;
  public readonly publicMessage: string;

  constructor(params: {
    operation: string;
    backend: StorageBackendType;
    projectId: string | null;
    cause: unknown;
  }) {
    const classified = classifyStorageError(params.cause);
    const rawMsg =
      params.cause instanceof Error ? params.cause.message : String(params.cause ?? 'Unknown error');
    super(`[${params.backend}:${params.operation}] ${rawMsg}`);
    this.name = 'StorageOperationError';
    this.operation = params.operation;
    this.backend = params.backend;
    this.projectId = params.projectId;
    this.grpcCode = classified.grpcCode;
    this.statusCode = classified.httpStatus;
    this.publicCode = classified.publicCode;
    this.publicMessage = classified.publicMessage;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashEmailForIndex(email: string): string {
  return crypto.createHash('sha256').update(normalizeEmail(email)).digest('hex');
}

export function isSafeUserId(userId: string): boolean {
  return SAFE_USER_ID_RE.test(userId);
}

export function isSafeAvatarFilename(filename: string): boolean {
  return SAFE_AVATAR_FILE_RE.test(filename);
}

export function isSafeTokenHash(tokenHash: string): boolean {
  return SAFE_TOKEN_HASH_RE.test(tokenHash);
}

/**
 * Recursively strips `undefined` object keys so Firestore documents and JSON
 * payloads remain strictly serializable without losing nested arrays or Buffers.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Buffer.isBuffer(value) || value instanceof Uint8Array || value instanceof Date) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

function extractErrorCode(err: unknown): number | string | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = (err as { code?: unknown }).code;
  if (typeof candidate === 'number' || typeof candidate === 'string') {
    return candidate;
  }
  return undefined;
}

export function classifyStorageError(err: unknown): {
  grpcCode?: number | string;
  httpStatus: number;
  publicCode: string;
  publicMessage: string;
  isCredentialOrPermissionError: boolean;
} {
  const code = extractErrorCode(err);
  const message = err instanceof Error ? err.message : String(err ?? '');
  const lower = message.toLowerCase();

  // gRPC PERMISSION_DENIED (7), UNAUTHENTICATED (16), or ADC missing credentials
  if (
    code === 7 ||
    code === 16 ||
    code === 'PERMISSION_DENIED' ||
    code === 'UNAUTHENTICATED' ||
    lower.includes('could not load the default credentials') ||
    lower.includes('missing or insufficient permissions') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  ) {
    return {
      grpcCode: code ?? 'AUTH_ERROR',
      httpStatus: 503,
      publicCode: 'STORAGE_PERMISSION_DENIED',
      publicMessage:
        'Database access is currently unavailable due to server configuration. Please try again shortly.',
      isCredentialOrPermissionError: true,
    };
  }

  // gRPC UNAVAILABLE (14), DEADLINE_EXCEEDED (4), RESOURCE_EXHAUSTED (8), ABORTED (10)
  if (
    code === 14 ||
    code === 4 ||
    code === 8 ||
    code === 10 ||
    code === 'UNAVAILABLE' ||
    code === 'DEADLINE_EXCEEDED' ||
    code === 'RESOURCE_EXHAUSTED' ||
    code === 'ABORTED' ||
    lower.includes('deadline exceeded') ||
    lower.includes('timed out') ||
    lower.includes('unavailable')
  ) {
    return {
      grpcCode: code ?? 'TRANSIENT_ERROR',
      httpStatus: 503,
      publicCode: 'STORAGE_UNAVAILABLE',
      publicMessage: 'Database service is temporarily unavailable. Please try again shortly.',
      isCredentialOrPermissionError: false,
    };
  }

  // gRPC ALREADY_EXISTS (6)
  if (code === 6 || code === 'ALREADY_EXISTS' || lower.includes('already exists')) {
    return {
      grpcCode: code ?? 6,
      httpStatus: 409,
      publicCode: 'STORAGE_CONFLICT',
      publicMessage: 'A conflicting record already exists. Please refresh and try again.',
      isCredentialOrPermissionError: false,
    };
  }

  return {
    grpcCode: code,
    httpStatus: 500,
    publicCode: 'STORAGE_ERROR',
    publicMessage: 'Unable to save or load data right now. Please try again.',
    isCredentialOrPermissionError: false,
  };
}

export function sanitizeDiagnosticMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');
  // Redact any accidental long hex strings (hashes/tokens) before logging
  return raw.replace(/\b[a-f0-9]{32,}\b/gi, '[REDACTED_HEX]').slice(0, 240);
}

export function logStorageError(
  operation: string,
  backend: StorageBackendType,
  projectId: string | null,
  err: unknown
): void {
  const classified = classifyStorageError(err);
  console.error(
    `[CareerOS Storage] op=${operation} backend=${backend} project=${projectId ?? 'local'} code=${String(
      classified.grpcCode ?? 'UNKNOWN'
    )} msg="${sanitizeDiagnosticMessage(err)}"`
  );
}

export interface ResolvedStorageConfig {
  mode: 'firestore-strict' | 'local-only' | 'auto-dev';
  projectId: string;
  databaseId: string;
  isProductionRuntime: boolean;
  isAiStudioSandbox: boolean;
  emulatorHost: string | null;
}

/**
 * Resolves the storage runtime mode cleanly from environment variables:
 * - Production (NODE_ENV=production or deployed Cloud Run service outside AI Studio preview)
 *   ALWAYS uses Firestore strictly with zero ephemeral-disk fallback.
 * - Explicit CAREEROS_STORAGE_MODE=firestore also strictly enforces Firestore.
 * - Explicit CAREEROS_STORAGE_MODE=local uses local filesystem storage for offline dev/testing.
 * - Otherwise (local development / AI Studio preview): uses Firestore when ADC or emulator is
 *   available, falling back to local filesystem storage only when local ADC is unauthorized.
 */
export function resolveStorageConfig(
  env: NodeJS.ProcessEnv = process.env
): ResolvedStorageConfig {
  const projectId = env.FIRESTORE_PROJECT_ID?.trim() || DEFAULT_FIRESTORE_PROJECT_ID;
  const databaseId = env.FIRESTORE_DATABASE_ID?.trim() || DEFAULT_FIRESTORE_DATABASE_ID;
  const emulatorHost = env.FIRESTORE_EMULATOR_HOST?.trim() || null;
  const explicitMode = (env.CAREEROS_STORAGE_MODE ?? '').trim().toLowerCase();

  const kService = (env.K_SERVICE ?? '').trim();
  const isAiStudioSandbox = Boolean(
    env.APPLET_ID?.trim() || /^ais-(dev|pre)-/.test(kService)
  );
  const isDeployedCloudRun = Boolean(kService) && !isAiStudioSandbox;
  const isProductionRuntime = env.NODE_ENV === 'production' || isDeployedCloudRun;

  if (explicitMode === 'local') {
    return {
      mode: 'local-only',
      projectId,
      databaseId,
      isProductionRuntime,
      isAiStudioSandbox,
      emulatorHost,
    };
  }

  if (explicitMode === 'firestore' || isProductionRuntime) {
    return {
      mode: 'firestore-strict',
      projectId,
      databaseId,
      isProductionRuntime,
      isAiStudioSandbox,
      emulatorHost,
    };
  }

  return {
    mode: 'auto-dev',
    projectId,
    databaseId,
    isProductionRuntime,
    isAiStudioSandbox,
    emulatorHost,
  };
}

// ===========================================================================
// Minimal Firestore structural interfaces (satisfied by @google-cloud/firestore
// AND deterministic unit-test doubles without mocking adapter business logic)
// ===========================================================================

export interface FirestoreDocSnapshotLike {
  readonly exists: boolean;
  readonly id: string;
  data(): Record<string, unknown> | undefined;
}

export interface FirestoreQuerySnapshotLike {
  readonly empty: boolean;
  readonly docs: ReadonlyArray<FirestoreDocSnapshotLike>;
}

export interface FirestoreDocRefLike {
  readonly id: string;
  get(): Promise<FirestoreDocSnapshotLike>;
  set(data: Record<string, unknown>): Promise<unknown>;
  create(data: Record<string, unknown>): Promise<unknown>;
  update(data: Record<string, unknown>): Promise<unknown>;
  delete(): Promise<unknown>;
  collection(name: string): FirestoreCollectionRefLike;
}

export interface FirestoreQueryLike {
  where(field: string, opStr: '==', value: unknown): FirestoreQueryLike;
  limit(n: number): FirestoreQueryLike;
  get(): Promise<FirestoreQuerySnapshotLike>;
}

export interface FirestoreCollectionRefLike extends FirestoreQueryLike {
  doc(id: string): FirestoreDocRefLike;
}

export interface FirestoreTransactionLike {
  get(ref: FirestoreDocRefLike): Promise<FirestoreDocSnapshotLike>;
  get(query: FirestoreQueryLike): Promise<FirestoreQuerySnapshotLike>;
  create(ref: FirestoreDocRefLike, data: Record<string, unknown>): unknown;
  set(ref: FirestoreDocRefLike, data: Record<string, unknown>): unknown;
  delete(ref: FirestoreDocRefLike): unknown;
}

export interface FirestoreBatchLike {
  set(ref: FirestoreDocRefLike, data: Record<string, unknown>): unknown;
  delete(ref: FirestoreDocRefLike): unknown;
  commit(): Promise<unknown>;
}

export interface FirestoreClientLike {
  collection(name: string): FirestoreCollectionRefLike;
  runTransaction<T>(fn: (tx: FirestoreTransactionLike) => Promise<T>): Promise<T>;
  batch(): FirestoreBatchLike;
}

export const FIRESTORE_COLLECTIONS = {
  accounts: 'accounts',
  emailIndex: 'email_index',
  sessions: 'sessions',
  workspaces: 'workspaces',
  avatars: 'avatars',
} as const;

function toBuffer(raw: unknown): Buffer | null {
  if (!raw) return null;
  if (Buffer.isBuffer(raw)) return raw;
  if (raw instanceof Uint8Array) return Buffer.from(raw);
  if (typeof raw === 'string') return Buffer.from(raw, 'base64');
  return null;
}

function parseStoredAccount(raw: Record<string, unknown> | undefined): StoredAccount | null {
  if (!raw) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.name !== 'string' ||
    typeof raw.passwordSalt !== 'string' ||
    typeof raw.passwordHash !== 'string' ||
    typeof raw.createdAt !== 'string'
  ) {
    return null;
  }
  return {
    id: raw.id,
    email: normalizeEmail(raw.email),
    name: raw.name,
    passwordSalt: raw.passwordSalt,
    passwordHash: raw.passwordHash,
    createdAt: raw.createdAt,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

function parseStoredSession(raw: Record<string, unknown> | undefined): StoredSession | null {
  if (!raw) return null;
  if (
    typeof raw.tokenHash !== 'string' ||
    typeof raw.userId !== 'string' ||
    typeof raw.createdAt !== 'string' ||
    typeof raw.expiresAt !== 'string'
  ) {
    return null;
  }
  return {
    tokenHash: raw.tokenHash,
    userId: raw.userId,
    createdAt: raw.createdAt,
    expiresAt: raw.expiresAt,
  };
}

export class FirestoreStorageAdapter implements CareerOSStorage {
  public readonly backend: StorageBackendType = 'firestore';
  public readonly storageMode: PublicStorageMode = 'firestore';
  public readonly workspaceProvider = 'firestore' as const;
  public readonly projectId: string;

  private readonly db: FirestoreClientLike;

  constructor(params: { projectId: string; databaseId?: string; client?: FirestoreClientLike }) {
    this.projectId = params.projectId;
    if (params.client) {
      this.db = params.client;
    } else {
      const options: ConstructorParameters<typeof Firestore>[0] = {
        projectId: params.projectId,
        ignoreUndefinedProperties: true,
      };
      if (params.databaseId && params.databaseId !== DEFAULT_FIRESTORE_DATABASE_ID) {
        options.databaseId = params.databaseId;
      }
      // Uses Google Cloud Application Default Credentials (ADC) — never embeds keys or JSON files
      this.db = new Firestore(options) as unknown as FirestoreClientLike;
    }
  }

  private wrapError(operation: string, err: unknown): never {
    if (err instanceof DuplicateEmailError || err instanceof InvalidStorageIdError) {
      throw err;
    }
    logStorageError(operation, this.backend, this.projectId, err);
    throw new StorageOperationError({
      operation,
      backend: this.backend,
      projectId: this.projectId,
      cause: err,
    });
  }

  async hasAnyAccount(): Promise<boolean> {
    try {
      const snap = await this.db
        .collection(FIRESTORE_COLLECTIONS.accounts)
        .limit(1)
        .get();
      return !snap.empty;
    } catch (err) {
      this.wrapError('hasAnyAccount', err);
    }
  }

  async findAccountByEmail(email: string): Promise<StoredAccount | null> {
    const normalized = normalizeEmail(email);
    const emailHash = hashEmailForIndex(normalized);
    try {
      const indexSnap = await this.db
        .collection(FIRESTORE_COLLECTIONS.emailIndex)
        .doc(emailHash)
        .get();

      if (indexSnap.exists) {
        const indexData = indexSnap.data();
        const userId = typeof indexData?.userId === 'string' ? indexData.userId : null;
        if (userId && isSafeUserId(userId)) {
          const accountSnap = await this.db
            .collection(FIRESTORE_COLLECTIONS.accounts)
            .doc(userId)
            .get();
          const parsed = accountSnap.exists ? parseStoredAccount(accountSnap.data()) : null;
          if (parsed && parsed.email === normalized) {
            return parsed;
          }
        }
      }

      // Fallback query supports any pre-existing account stored without an email_index entry
      const querySnap = await this.db
        .collection(FIRESTORE_COLLECTIONS.accounts)
        .where('email', '==', normalized)
        .limit(1)
        .get();
      if (querySnap.empty) return null;
      return parseStoredAccount(querySnap.docs[0]?.data());
    } catch (err) {
      this.wrapError('findAccountByEmail', err);
    }
  }

  async findAccountById(userId: string): Promise<StoredAccount | null> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const snap = await this.db
        .collection(FIRESTORE_COLLECTIONS.accounts)
        .doc(userId)
        .get();
      if (!snap.exists) return null;
      return parseStoredAccount(snap.data());
    } catch (err) {
      this.wrapError('findAccountById', err);
    }
  }

  /**
   * Atomically enforces email uniqueness and creates email_index, account, and
   * initial workspace inside a single Firestore transaction.
   */
  async createAccountWithWorkspace(
    account: StoredAccount,
    initialWorkspace: WorkspaceState
  ): Promise<void> {
    if (!isSafeUserId(account.id)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    const normalizedEmail = normalizeEmail(account.email);
    const emailHash = hashEmailForIndex(normalizedEmail);
    const emailIndexRef = this.db
      .collection(FIRESTORE_COLLECTIONS.emailIndex)
      .doc(emailHash);
    const accountRef = this.db
      .collection(FIRESTORE_COLLECTIONS.accounts)
      .doc(account.id);
    const workspaceRef = this.db
      .collection(FIRESTORE_COLLECTIONS.workspaces)
      .doc(account.id);
    const duplicateQuery = this.db
      .collection(FIRESTORE_COLLECTIONS.accounts)
      .where('email', '==', normalizedEmail)
      .limit(1);

    const accountPayload = stripUndefinedDeep({
      ...account,
      email: normalizedEmail,
    }) as Record<string, unknown>;

    const workspacePayload = stripUndefinedDeep({
      ...initialWorkspace,
      studentProfile: {
        ...initialWorkspace.studentProfile,
        id: account.id,
        email: normalizedEmail,
      },
      storageProvider: 'firestore',
    }) as Record<string, unknown>;

    try {
      await this.db.runTransaction(async (tx) => {
        const [indexSnap, existingByEmail] = await Promise.all([
          tx.get(emailIndexRef),
          tx.get(duplicateQuery),
        ]);

        if (indexSnap.exists || !existingByEmail.empty) {
          throw new DuplicateEmailError();
        }

        tx.create(emailIndexRef, {
          userId: account.id,
          email: normalizedEmail,
          createdAt: account.createdAt,
        });
        tx.create(accountRef, accountPayload);
        tx.create(workspaceRef, workspacePayload);
      });
    } catch (err) {
      if (err instanceof DuplicateEmailError) {
        throw err;
      }
      const code = extractErrorCode(err);
      if (code === 6 || code === 'ALREADY_EXISTS') {
        throw new DuplicateEmailError();
      }
      this.wrapError('createAccountWithWorkspace', err);
    }
  }

  async updateAccountName(userId: string, name: string): Promise<void> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      await this.db
        .collection(FIRESTORE_COLLECTIONS.accounts)
        .doc(userId)
        .update({
          name,
          updatedAt: new Date().toISOString(),
        });
    } catch (err) {
      this.wrapError('updateAccountName', err);
    }
  }

  async createSession(session: StoredSession): Promise<void> {
    if (!isSafeTokenHash(session.tokenHash) || !isSafeUserId(session.userId)) {
      throw new InvalidStorageIdError('Invalid session identifier.');
    }
    try {
      const expiresMs = Date.parse(session.expiresAt);
      const payload: Record<string, unknown> = {
        tokenHash: session.tokenHash,
        userId: session.userId,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
      };
      if (Number.isFinite(expiresMs)) {
        payload.expiresAtTimestamp = Timestamp.fromMillis(expiresMs);
      }
      await this.db
        .collection(FIRESTORE_COLLECTIONS.sessions)
        .doc(session.tokenHash)
        .set(payload);
    } catch (err) {
      this.wrapError('createSession', err);
    }
  }

  async getActiveSession(tokenHash: string): Promise<StoredSession | null> {
    if (!isSafeTokenHash(tokenHash)) return null;
    try {
      const ref = this.db
        .collection(FIRESTORE_COLLECTIONS.sessions)
        .doc(tokenHash);
      const snap = await ref.get();
      if (!snap.exists) return null;
      const parsed = parseStoredSession(snap.data());
      if (!parsed) return null;

      if (Date.parse(parsed.expiresAt) <= Date.now()) {
        // Best-effort cleanup of expired session
        await ref.delete().catch(() => {});
        return null;
      }
      return parsed;
    } catch (err) {
      this.wrapError('getActiveSession', err);
    }
  }

  async deleteSession(tokenHash: string): Promise<void> {
    if (!isSafeTokenHash(tokenHash)) return;
    try {
      await this.db
        .collection(FIRESTORE_COLLECTIONS.sessions)
        .doc(tokenHash)
        .delete();
    } catch (err) {
      this.wrapError('deleteSession', err);
    }
  }

  async getWorkspace(userId: string): Promise<WorkspaceState | null> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const snap = await this.db
        .collection(FIRESTORE_COLLECTIONS.workspaces)
        .doc(userId)
        .get();
      if (!snap.exists) return null;
      const data = snap.data() as unknown as WorkspaceState | undefined;
      if (!data || typeof data !== 'object' || !data.studentProfile) {
        return null;
      }
      return {
        ...data,
        storageProvider: 'firestore',
      };
    } catch (err) {
      this.wrapError('getWorkspace', err);
    }
  }

  async saveWorkspace(userId: string, state: WorkspaceState): Promise<void> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const payload = stripUndefinedDeep({
        ...state,
        studentProfile: {
          ...state.studentProfile,
          id: userId,
        },
        storageProvider: 'firestore',
      }) as Record<string, unknown>;

      await this.db
        .collection(FIRESTORE_COLLECTIONS.workspaces)
        .doc(userId)
        .set(payload);
    } catch (err) {
      this.wrapError('saveWorkspace', err);
    }
  }

  async saveAvatar(avatar: StoredAvatar): Promise<void> {
    if (!isSafeAvatarFilename(avatar.filename) || !isSafeUserId(avatar.userId)) {
      throw new InvalidStorageIdError('Invalid avatar metadata.');
    }
    try {
      const avatarRef = this.db
        .collection(FIRESTORE_COLLECTIONS.avatars)
        .doc(avatar.filename);

      if (avatar.data.length <= AVATAR_INLINE_MAX_BYTES) {
        await avatarRef.set({
          filename: avatar.filename,
          userId: avatar.userId,
          contentType: avatar.contentType,
          sizeBytes: avatar.data.length,
          chunkCount: 0,
          data: avatar.data,
          createdAt: avatar.createdAt,
        });
        return;
      }

      const chunks: Buffer[] = [];
      for (let offset = 0; offset < avatar.data.length; offset += AVATAR_CHUNK_SIZE_BYTES) {
        chunks.push(avatar.data.subarray(offset, offset + AVATAR_CHUNK_SIZE_BYTES));
      }

      const batch = this.db.batch();
      batch.set(avatarRef, {
        filename: avatar.filename,
        userId: avatar.userId,
        contentType: avatar.contentType,
        sizeBytes: avatar.data.length,
        chunkCount: chunks.length,
        createdAt: avatar.createdAt,
      });

      const chunksCol = avatarRef.collection('chunks');
      chunks.forEach((chunkBuf, index) => {
        batch.set(chunksCol.doc(String(index).padStart(3, '0')), {
          index,
          data: chunkBuf,
        });
      });

      await batch.commit();
    } catch (err) {
      this.wrapError('saveAvatar', err);
    }
  }

  async getAvatar(filename: string): Promise<StoredAvatar | null> {
    if (!isSafeAvatarFilename(filename)) {
      throw new InvalidStorageIdError('Invalid avatar filename.');
    }
    try {
      const avatarRef = this.db
        .collection(FIRESTORE_COLLECTIONS.avatars)
        .doc(filename);
      const snap = await avatarRef.get();
      if (!snap.exists) return null;
      const meta = snap.data();
      if (
        !meta ||
        typeof meta.userId !== 'string' ||
        (meta.contentType !== 'image/png' &&
          meta.contentType !== 'image/jpeg' &&
          meta.contentType !== 'image/webp')
      ) {
        return null;
      }

      const chunkCount = typeof meta.chunkCount === 'number' ? meta.chunkCount : 0;
      let dataBuf: Buffer | null = null;

      if (chunkCount === 0) {
        dataBuf = toBuffer(meta.data);
      } else {
        const chunksCol = avatarRef.collection('chunks');
        const chunkSnaps = await Promise.all(
          Array.from({ length: chunkCount }, (_, i) =>
            chunksCol.doc(String(i).padStart(3, '0')).get()
          )
        );
        const parts: Buffer[] = [];
        for (const chunkSnap of chunkSnaps) {
          const part = chunkSnap.exists ? toBuffer(chunkSnap.data()?.data) : null;
          if (!part) return null;
          parts.push(part);
        }
        dataBuf = Buffer.concat(parts);
      }

      if (!dataBuf) return null;
      return {
        filename,
        userId: meta.userId,
        contentType: meta.contentType,
        data: dataBuf,
        createdAt: typeof meta.createdAt === 'string' ? meta.createdAt : new Date().toISOString(),
      };
    } catch (err) {
      this.wrapError('getAvatar', err);
    }
  }

  async deleteAvatar(filename: string): Promise<void> {
    if (!isSafeAvatarFilename(filename)) return;
    try {
      const avatarRef = this.db
        .collection(FIRESTORE_COLLECTIONS.avatars)
        .doc(filename);
      const snap = await avatarRef.get();
      if (!snap.exists) return;

      const chunkCount = typeof snap.data()?.chunkCount === 'number' ? Number(snap.data()?.chunkCount) : 0;
      const batch = this.db.batch();
      if (chunkCount > 0) {
        const chunksCol = avatarRef.collection('chunks');
        for (let i = 0; i < chunkCount; i += 1) {
          batch.delete(chunksCol.doc(String(i).padStart(3, '0')));
        }
      }
      batch.delete(avatarRef);
      await batch.commit();
    } catch (err) {
      this.wrapError('deleteAvatar', err);
    }
  }

  async checkHealth(): Promise<StorageHealthInfo> {
    try {
      await this.db.collection(FIRESTORE_COLLECTIONS.accounts).limit(1).get();
      return {
        ok: true,
        backend: this.backend,
        storageMode: this.storageMode,
        projectId: this.projectId,
      };
    } catch (err) {
      const classified = classifyStorageError(err);
      return {
        ok: false,
        backend: this.backend,
        storageMode: this.storageMode,
        projectId: this.projectId,
        errorCode: classified.grpcCode,
        message: sanitizeDiagnosticMessage(err),
      };
    }
  }
}

// ===========================================================================
// Local Development Filesystem Storage Adapter (.careeros-data/)
// Implements the exact same CareerOSStorage contract with atomic writes and
// zero swallowed errors, preserving existing local accounts/workspaces.
// ===========================================================================

export class LocalFileStorageAdapter implements CareerOSStorage {
  public readonly backend: StorageBackendType = 'local-file';
  public readonly storageMode: PublicStorageMode = 'local-development';
  public readonly workspaceProvider = 'local-api' as const;
  public readonly projectId: string | null = null;

  private readonly dataDir: string;
  private readonly accountsFile: string;
  private readonly sessionsFile: string;
  private readonly usersDir: string;
  private readonly avatarsDir: string;
  private readonly pendingSignupEmails = new Set<string>();

  constructor(dataDir: string = path.resolve(process.cwd(), '.careeros-data')) {
    this.dataDir = path.resolve(dataDir);
    this.accountsFile = path.resolve(this.dataDir, 'accounts.json');
    this.sessionsFile = path.resolve(this.dataDir, 'sessions.json');
    this.usersDir = path.resolve(this.dataDir, 'users');
    this.avatarsDir = path.resolve(this.dataDir, 'avatars');
  }

  private ensureDirs(): void {
    for (const dir of [this.dataDir, this.usersDir, this.avatarsDir]) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  private ensureSafePath(baseDir: string, filePath: string): void {
    const normalizedBase = baseDir + path.sep;
    if (!filePath.startsWith(normalizedBase)) {
      throw new InvalidStorageIdError('Invalid storage path boundary.');
    }
  }

  private wrapError(operation: string, err: unknown): never {
    if (err instanceof DuplicateEmailError || err instanceof InvalidStorageIdError) {
      throw err;
    }
    logStorageError(operation, this.backend, this.projectId, err);
    throw new StorageOperationError({
      operation,
      backend: this.backend,
      projectId: this.projectId,
      cause: err,
    });
  }

  private readJsonFile<T>(filePath: string, fallback: T): T {
    this.ensureSafePath(this.dataDir, filePath);
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  }

  private writeJsonFileAtomic(filePath: string, value: unknown): void {
    this.ensureSafePath(this.dataDir, filePath);
    this.ensureDirs();
    const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    this.ensureSafePath(this.dataDir, tmpPath);
    fs.writeFileSync(tmpPath, JSON.stringify(stripUndefinedDeep(value), null, 2), 'utf-8');
    fs.renameSync(tmpPath, filePath);
  }

  private loadAccountsSync(): StoredAccount[] {
    const raw = this.readJsonFile<unknown>(this.accountsFile, []);
    return Array.isArray(raw) ? (raw as StoredAccount[]) : [];
  }

  private loadActiveSessionsSync(): StoredSession[] {
    const raw = this.readJsonFile<unknown>(this.sessionsFile, []);
    if (!Array.isArray(raw)) return [];
    const now = Date.now();
    return (raw as StoredSession[]).filter(
      (s) => s && typeof s.tokenHash === 'string' && Date.parse(s.expiresAt) > now
    );
  }

  async hasAnyAccount(): Promise<boolean> {
    try {
      return this.loadAccountsSync().length > 0;
    } catch (err) {
      this.wrapError('hasAnyAccount', err);
    }
  }

  async findAccountByEmail(email: string): Promise<StoredAccount | null> {
    const normalized = normalizeEmail(email);
    try {
      const found = this.loadAccountsSync().find(
        (a) => normalizeEmail(a.email) === normalized
      );
      return found ? { ...found, email: normalizeEmail(found.email) } : null;
    } catch (err) {
      this.wrapError('findAccountByEmail', err);
    }
  }

  async findAccountById(userId: string): Promise<StoredAccount | null> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const found = this.loadAccountsSync().find((a) => a.id === userId);
      return found ? { ...found, email: normalizeEmail(found.email) } : null;
    } catch (err) {
      this.wrapError('findAccountById', err);
    }
  }

  async createAccountWithWorkspace(
    account: StoredAccount,
    initialWorkspace: WorkspaceState
  ): Promise<void> {
    if (!isSafeUserId(account.id)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    const normalizedEmail = normalizeEmail(account.email);
    if (this.pendingSignupEmails.has(normalizedEmail)) {
      throw new DuplicateEmailError();
    }
    this.pendingSignupEmails.add(normalizedEmail);
    try {
      const accounts = this.loadAccountsSync();
      if (accounts.some((a) => normalizeEmail(a.email) === normalizedEmail)) {
        throw new DuplicateEmailError();
      }

      const workspacePath = path.resolve(this.usersDir, `${account.id}.json`);
      this.ensureSafePath(this.usersDir, workspacePath);

      const workspacePayload: WorkspaceState = {
        ...initialWorkspace,
        studentProfile: {
          ...initialWorkspace.studentProfile,
          id: account.id,
          email: normalizedEmail,
        },
        storageProvider: 'local-api',
      };

      this.writeJsonFileAtomic(workspacePath, workspacePayload);
      accounts.push({ ...account, email: normalizedEmail });
      this.writeJsonFileAtomic(this.accountsFile, accounts);
    } catch (err) {
      this.wrapError('createAccountWithWorkspace', err);
    } finally {
      this.pendingSignupEmails.delete(normalizedEmail);
    }
  }

  async updateAccountName(userId: string, name: string): Promise<void> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const accounts = this.loadAccountsSync();
      const idx = accounts.findIndex((a) => a.id === userId);
      if (idx >= 0) {
        accounts[idx] = {
          ...accounts[idx],
          name,
          updatedAt: new Date().toISOString(),
        };
        this.writeJsonFileAtomic(this.accountsFile, accounts);
      }
    } catch (err) {
      this.wrapError('updateAccountName', err);
    }
  }

  async createSession(session: StoredSession): Promise<void> {
    if (!isSafeTokenHash(session.tokenHash) || !isSafeUserId(session.userId)) {
      throw new InvalidStorageIdError('Invalid session identifier.');
    }
    try {
      const sessions = this.loadActiveSessionsSync().filter(
        (s) => s.tokenHash !== session.tokenHash
      );
      sessions.push(session);
      this.writeJsonFileAtomic(this.sessionsFile, sessions);
    } catch (err) {
      this.wrapError('createSession', err);
    }
  }

  async getActiveSession(tokenHash: string): Promise<StoredSession | null> {
    if (!isSafeTokenHash(tokenHash)) return null;
    try {
      const found = this.loadActiveSessionsSync().find((s) => s.tokenHash === tokenHash);
      return found ?? null;
    } catch (err) {
      this.wrapError('getActiveSession', err);
    }
  }

  async deleteSession(tokenHash: string): Promise<void> {
    if (!isSafeTokenHash(tokenHash)) return;
    try {
      const remaining = this.loadActiveSessionsSync().filter(
        (s) => s.tokenHash !== tokenHash
      );
      this.writeJsonFileAtomic(this.sessionsFile, remaining);
    } catch (err) {
      this.wrapError('deleteSession', err);
    }
  }

  async getWorkspace(userId: string): Promise<WorkspaceState | null> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const filePath = path.resolve(this.usersDir, `${userId}.json`);
      this.ensureSafePath(this.usersDir, filePath);
      if (!fs.existsSync(filePath)) return null;
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (!parsed || typeof parsed !== 'object' || !parsed.studentProfile) {
        return null;
      }
      return { ...parsed, storageProvider: 'local-api' };
    } catch (err) {
      this.wrapError('getWorkspace', err);
    }
  }

  async saveWorkspace(userId: string, state: WorkspaceState): Promise<void> {
    if (!isSafeUserId(userId)) {
      throw new InvalidStorageIdError('Invalid user identifier.');
    }
    try {
      const filePath = path.resolve(this.usersDir, `${userId}.json`);
      this.ensureSafePath(this.usersDir, filePath);
      const payload: WorkspaceState = {
        ...state,
        studentProfile: {
          ...state.studentProfile,
          id: userId,
        },
        storageProvider: 'local-api',
      };
      this.writeJsonFileAtomic(filePath, payload);
    } catch (err) {
      this.wrapError('saveWorkspace', err);
    }
  }

  async saveAvatar(avatar: StoredAvatar): Promise<void> {
    if (!isSafeAvatarFilename(avatar.filename) || !isSafeUserId(avatar.userId)) {
      throw new InvalidStorageIdError('Invalid avatar metadata.');
    }
    try {
      this.ensureDirs();
      const fullPath = path.resolve(this.avatarsDir, avatar.filename);
      this.ensureSafePath(this.avatarsDir, fullPath);
      fs.writeFileSync(fullPath, avatar.data);
    } catch (err) {
      this.wrapError('saveAvatar', err);
    }
  }

  async getAvatar(filename: string): Promise<StoredAvatar | null> {
    if (!isSafeAvatarFilename(filename)) {
      throw new InvalidStorageIdError('Invalid avatar filename.');
    }
    try {
      const fullPath = path.resolve(this.avatarsDir, filename);
      this.ensureSafePath(this.avatarsDir, fullPath);
      if (!fs.existsSync(fullPath)) return null;
      const data = fs.readFileSync(fullPath);
      const ext = path.extname(filename).toLowerCase();
      const contentType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      return {
        filename,
        userId: 'local',
        contentType,
        data,
        createdAt: new Date().toISOString(),
      };
    } catch (err) {
      this.wrapError('getAvatar', err);
    }
  }

  async deleteAvatar(filename: string): Promise<void> {
    if (!isSafeAvatarFilename(filename)) return;
    try {
      const fullPath = path.resolve(this.avatarsDir, filename);
      this.ensureSafePath(this.avatarsDir, fullPath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (err) {
      this.wrapError('deleteAvatar', err);
    }
  }

  async checkHealth(): Promise<StorageHealthInfo> {
    try {
      this.ensureDirs();
      return {
        ok: true,
        backend: this.backend,
        storageMode: this.storageMode,
        projectId: null,
      };
    } catch (err) {
      return {
        ok: false,
        backend: this.backend,
        storageMode: this.storageMode,
        projectId: null,
        message: sanitizeDiagnosticMessage(err),
      };
    }
  }
}

function withBoundedTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    }),
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

/**
 * Initializes the CareerOS storage backend:
 * - Production / Cloud Run / CAREEROS_STORAGE_MODE=firestore: connects permanently to
 *   Google Cloud Firestore (project `careeros-fb18b` by default) via ADC with no blocking
 *   startup delay so Cloud Run health checks succeed immediately.
 * - Development: uses Firestore automatically when ADC or FIRESTORE_EMULATOR_HOST is authorized,
 *   otherwise falls back cleanly to local `.careeros-data/` storage with an explicit diagnostic log.
 */
export async function initializeStorage(
  env: NodeJS.ProcessEnv = process.env,
  localDataDir?: string
): Promise<CareerOSStorage> {
  const config = resolveStorageConfig(env);

  if (config.mode === 'local-only') {
    console.info(
      '[CareerOS Storage] Using local filesystem storage (.careeros-data) via CAREEROS_STORAGE_MODE=local.'
    );
    return new LocalFileStorageAdapter(localDataDir);
  }

  const firestoreAdapter = new FirestoreStorageAdapter({
    projectId: config.projectId,
    databaseId: config.databaseId,
  });

  if (config.mode === 'firestore-strict') {
    console.info(
      `[CareerOS Storage] Configured permanent Firestore backend via ADC (project=${config.projectId}, database=${config.databaseId}).`
    );
    // Non-blocking startup connectivity diagnostic (never delays Cloud Run port binding)
    void withBoundedTimeout(
      firestoreAdapter.checkHealth(),
      5000,
      'Firestore startup check'
    )
      .then((health) => {
        if (health.ok) {
          console.info(
            `[CareerOS Storage] Firestore connectivity verified (project=${config.projectId}).`
          );
        } else {
          console.error(
            `[CareerOS Storage] Firestore startup connectivity warning (project=${config.projectId}, code=${String(
              health.errorCode ?? 'UNKNOWN'
            )}): ${health.message ?? 'Unable to reach Firestore.'}`
          );
        }
      })
      .catch((err) => {
        console.error(
          `[CareerOS Storage] Firestore startup check failed (project=${config.projectId}): ${sanitizeDiagnosticMessage(
            err
          )}`
        );
      });
    return firestoreAdapter;
  }

  // auto-dev mode: if Firestore emulator is configured, use Firestore directly
  if (config.emulatorHost) {
    console.info(
      `[CareerOS Storage] Using Firestore emulator at ${config.emulatorHost} (project=${config.projectId}).`
    );
    return firestoreAdapter;
  }

  // Probe ADC connectivity with a short bounded timeout in development
  try {
    const health = await withBoundedTimeout(
      firestoreAdapter.checkHealth(),
      2500,
      'Firestore dev ADC probe'
    );
    if (health.ok) {
      console.info(
        `[CareerOS Storage] Connected to Firestore via local ADC (project=${config.projectId}).`
      );
      return firestoreAdapter;
    }
    console.warn(
      `[CareerOS Storage] Firestore ADC unavailable/unauthorized in development for project=${config.projectId} (code=${String(
        health.errorCode ?? 'UNKNOWN'
      )}). Falling back to local filesystem storage (.careeros-data). Production Cloud Run strictly uses Firestore.`
    );
  } catch (err) {
    console.warn(
      `[CareerOS Storage] Firestore dev probe skipped (${sanitizeDiagnosticMessage(
        err
      )}). Falling back to local filesystem storage (.careeros-data). Production Cloud Run strictly uses Firestore.`
    );
  }

  return new LocalFileStorageAdapter(localDataDir);
}
