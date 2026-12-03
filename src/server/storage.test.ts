import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createCareerOSApp } from '../../server.ts';
import type { WorkspaceState } from '../types/domain.ts';
import {
  AVATAR_INLINE_MAX_BYTES,
  DEFAULT_FIRESTORE_PROJECT_ID,
  DuplicateEmailError,
  type FirestoreBatchLike,
  type FirestoreClientLike,
  type FirestoreCollectionRefLike,
  type FirestoreDocRefLike,
  type FirestoreDocSnapshotLike,
  type FirestoreQueryLike,
  type FirestoreQuerySnapshotLike,
  FirestoreStorageAdapter,
  type FirestoreTransactionLike,
  LocalFileStorageAdapter,
  StorageOperationError,
  classifyStorageError,
  resolveStorageConfig,
  sanitizeDiagnosticMessage,
} from './storage.ts';

/**
 * Faithful in-memory Firestore engine implementing document paths, subcollections,
 * where('==').limit() queries, serialized transactions, tx.create ALREADY_EXISTS
 * enforcement, batch commits, and fault injection for error-handling tests.
 */
class InMemoryFirestoreEngine {
  public readonly docs = new Map<string, Record<string, unknown>>();
  public injectedError: Error | null = null;
  public writeCount = 0;
  private txChain: Promise<unknown> = Promise.resolve();

  private checkFault(): void {
    if (this.injectedError) {
      throw this.injectedError;
    }
  }

  private cloneRecord(data: Record<string, unknown>): Record<string, unknown> {
    const cloneValue = (val: unknown): unknown => {
      if (Buffer.isBuffer(val)) return Buffer.from(val);
      if (val instanceof Uint8Array) return Buffer.from(val);
      if (Array.isArray(val)) return val.map(cloneValue);
      if (val && typeof val === 'object') {
        if ('toMillis' in (val as Record<string, unknown>)) {
          return val;
        }
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          out[k] = cloneValue(v);
        }
        return out;
      }
      return val;
    };
    return cloneValue(data) as Record<string, unknown>;
  }

  public createClient(): FirestoreClientLike {
    const engine = this;

    const makeSnapshot = (fullPath: string, id: string): FirestoreDocSnapshotLike => {
      const stored = engine.docs.get(fullPath);
      return {
        exists: stored !== undefined,
        id,
        data: () => (stored ? engine.cloneRecord(stored) : undefined),
      };
    };

    const makeQuery = (
      colPath: string,
      filters: Array<{ field: string; value: unknown }>,
      limitCount?: number
    ): FirestoreQueryLike & { _runSync(): FirestoreQuerySnapshotLike } => ({
      where(field: string, _opStr: '==', value: unknown) {
        return makeQuery(colPath, [...filters, { field, value }], limitCount);
      },
      limit(n: number) {
        return makeQuery(colPath, filters, n);
      },
      _runSync(): FirestoreQuerySnapshotLike {
        const prefix = `${colPath}/`;
        const matches: FirestoreDocSnapshotLike[] = [];
        for (const [fullPath, data] of engine.docs.entries()) {
          if (!fullPath.startsWith(prefix)) continue;
          const rest = fullPath.slice(prefix.length);
          if (rest.includes('/')) continue; // direct children only
          const ok = filters.every((f) => data[f.field] === f.value);
          if (ok) {
            matches.push(makeSnapshot(fullPath, rest));
            if (limitCount !== undefined && matches.length >= limitCount) break;
          }
        }
        return {
          empty: matches.length === 0,
          docs: matches,
        };
      },
      async get(): Promise<FirestoreQuerySnapshotLike> {
        engine.checkFault();
        return this._runSync();
      },
    });

    const makeDocRef = (
      fullPath: string,
      id: string
    ): FirestoreDocRefLike & { _fullPath: string } => ({
      _fullPath: fullPath,
      id,
      async get() {
        engine.checkFault();
        return makeSnapshot(fullPath, id);
      },
      async set(data: Record<string, unknown>) {
        engine.checkFault();
        engine.writeCount += 1;
        engine.docs.set(fullPath, engine.cloneRecord(data));
      },
      async create(data: Record<string, unknown>) {
        engine.checkFault();
        if (engine.docs.has(fullPath)) {
          const err = new Error(`6 ALREADY_EXISTS: Document already exists: ${fullPath}`) as Error & {
            code?: number;
          };
          err.code = 6;
          throw err;
        }
        engine.writeCount += 1;
        engine.docs.set(fullPath, engine.cloneRecord(data));
      },
      async update(data: Record<string, unknown>) {
        engine.checkFault();
        const existing = engine.docs.get(fullPath);
        if (!existing) {
          const err = new Error(`5 NOT_FOUND: Document not found: ${fullPath}`) as Error & {
            code?: number;
          };
          err.code = 5;
          throw err;
        }
        engine.writeCount += 1;
        engine.docs.set(fullPath, { ...existing, ...engine.cloneRecord(data) });
      },
      async delete() {
        engine.checkFault();
        engine.writeCount += 1;
        engine.docs.delete(fullPath);
      },
      collection(subName: string) {
        return makeCollection(`${fullPath}/${subName}`);
      },
    });

    const makeCollection = (colPath: string): FirestoreCollectionRefLike => {
      const baseQuery = makeQuery(colPath, []);
      return {
        doc(id: string) {
          return makeDocRef(`${colPath}/${id}`, id);
        },
        where: baseQuery.where.bind(baseQuery),
        limit: baseQuery.limit.bind(baseQuery),
        get: baseQuery.get.bind(baseQuery),
      };
    };

    return {
      collection(name: string) {
        return makeCollection(name);
      },
      async runTransaction<T>(fn: (tx: FirestoreTransactionLike) => Promise<T>): Promise<T> {
        const execute = async (): Promise<T> => {
          engine.checkFault();
          const pendingOps: Array<() => void> = [];

          const tx: FirestoreTransactionLike = {
            async get(target: FirestoreDocRefLike | FirestoreQueryLike): Promise<any> {
              engine.checkFault();
              if ('_fullPath' in target) {
                const ref = target as FirestoreDocRefLike & { _fullPath: string };
                return makeSnapshot(ref._fullPath, ref.id);
              }
              return (target as FirestoreQueryLike & { _runSync(): FirestoreQuerySnapshotLike })._runSync();
            },
            create(ref: FirestoreDocRefLike, data: Record<string, unknown>) {
              const typed = ref as FirestoreDocRefLike & { _fullPath: string };
              pendingOps.push(() => {
                if (engine.docs.has(typed._fullPath)) {
                  const err = new Error('6 ALREADY_EXISTS') as Error & { code?: number };
                  err.code = 6;
                  throw err;
                }
                engine.writeCount += 1;
                engine.docs.set(typed._fullPath, engine.cloneRecord(data));
              });
            },
            set(ref: FirestoreDocRefLike, data: Record<string, unknown>) {
              const typed = ref as FirestoreDocRefLike & { _fullPath: string };
              pendingOps.push(() => {
                engine.writeCount += 1;
                engine.docs.set(typed._fullPath, engine.cloneRecord(data));
              });
            },
            delete(ref: FirestoreDocRefLike) {
              const typed = ref as FirestoreDocRefLike & { _fullPath: string };
              pendingOps.push(() => {
                engine.writeCount += 1;
                engine.docs.delete(typed._fullPath);
              });
            },
          };

          const result = await fn(tx);
          for (const op of pendingOps) {
            op();
          }
          return result;
        };

        const run = engine.txChain.then(execute, execute);
        engine.txChain = run.catch(() => {});
        return run;
      },
      batch(): FirestoreBatchLike {
        const ops: Array<() => void> = [];
        return {
          set(ref: FirestoreDocRefLike, data: Record<string, unknown>) {
            const typed = ref as FirestoreDocRefLike & { _fullPath: string };
            ops.push(() => {
              engine.writeCount += 1;
              engine.docs.set(typed._fullPath, engine.cloneRecord(data));
            });
          },
          delete(ref: FirestoreDocRefLike) {
            const typed = ref as FirestoreDocRefLike & { _fullPath: string };
            ops.push(() => {
              engine.writeCount += 1;
              engine.docs.delete(typed._fullPath);
            });
          },
          async commit() {
            engine.checkFault();
            for (const op of ops) op();
          },
        };
      },
    };
  }
}

async function startTestHttpServer(app: ReturnType<typeof createCareerOSApp>): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve()))),
  };
}

function makeValidPngDataUrl(extraPaddingBytes = 64): string {
  // Minimal valid PNG header + padding bytes so magic-byte detection passes
  const header = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const body = Buffer.alloc(extraPaddingBytes, 0x42);
  const full = Buffer.concat([header, body]);
  return `data:image/png;base64,${full.toString('base64')}`;
}

test('resolveStorageConfig enforces strict Firestore in Cloud Run / production and defaults to careeros-fb18b', () => {
  const prodCfg = resolveStorageConfig({ NODE_ENV: 'production' });
  assert.equal(prodCfg.mode, 'firestore-strict');
  assert.equal(prodCfg.projectId, DEFAULT_FIRESTORE_PROJECT_ID);

  const cloudRunCfg = resolveStorageConfig({
    NODE_ENV: 'development',
    K_SERVICE: 'careeros-your-career-engineered',
  });
  assert.equal(cloudRunCfg.mode, 'firestore-strict');
  assert.equal(cloudRunCfg.projectId, 'careeros-fb18b');

  const sandboxCfg = resolveStorageConfig({
    NODE_ENV: 'development',
    K_SERVICE: 'ais-dev-ruw4ajpezdct4zt7cwxjuu',
    APPLET_ID: 'b644e57e',
  });
  assert.equal(sandboxCfg.mode, 'auto-dev');
  assert.equal(sandboxCfg.isAiStudioSandbox, true);

  const localOverride = resolveStorageConfig({
    NODE_ENV: 'production',
    CAREEROS_STORAGE_MODE: 'local',
  });
  assert.equal(localOverride.mode, 'local-only');
});

test('error classifier and diagnostic sanitizer never leak sensitive hex hashes/tokens', () => {
  const perm = classifyStorageError({ code: 7, message: '7 PERMISSION_DENIED: Missing permissions' });
  assert.equal(perm.httpStatus, 503);
  assert.equal(perm.publicCode, 'STORAGE_PERMISSION_DENIED');

  const unavail = classifyStorageError({ code: 14, message: '14 UNAVAILABLE: network drop' });
  assert.equal(unavail.httpStatus, 503);
  assert.equal(unavail.publicCode, 'STORAGE_UNAVAILABLE');

  const redacted = sanitizeDiagnosticMessage(
    new Error('Failed for token 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')
  );
  assert.ok(!redacted.includes('0123456789abcdef'));
  assert.ok(redacted.includes('[REDACTED_HEX]'));
});

test('Firestore backend end-to-end: atomic signup, duplicate rejection, login, full workspace persistence across instances, avatars, logout, isolation, and error propagation', async () => {
  const firestoreEngine = new InMemoryFirestoreEngine();

  // Simulate TWO independent Cloud Run instances sharing the same Firestore database
  const adapterInstance1 = new FirestoreStorageAdapter({
    projectId: DEFAULT_FIRESTORE_PROJECT_ID,
    client: firestoreEngine.createClient(),
  });
  const adapterInstance2 = new FirestoreStorageAdapter({
    projectId: DEFAULT_FIRESTORE_PROJECT_ID,
    client: firestoreEngine.createClient(),
  });

  const server1 = await startTestHttpServer(createCareerOSApp(adapterInstance1));
  const server2 = await startTestHttpServer(createCareerOSApp(adapterInstance2));

  try {
    // 1. Health reports Firestore connected to careeros-fb18b
    const healthRes = await fetch(`${server1.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(health.storageMode, 'firestore');
    assert.equal(health.storageBackend, 'firestore');
    assert.equal(health.firestoreProjectId, 'careeros-fb18b');

    // 2. Concurrent atomic signup for the same email: exactly ONE 201 and ONE 409
    const signupPayload = {
      name: 'Aarav Sharma',
      email: 'Aarav.Sharma@Example.com',
      password: 'StrongPassword#2026',
    };
    const [race1, race2] = await Promise.all([
      fetch(`${server1.baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
        body: JSON.stringify(signupPayload),
      }),
      fetch(`${server2.baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
        body: JSON.stringify({
          ...signupPayload,
          email: 'aarav.sharma@example.com',
        }),
      }),
    ]);

    const statuses = [race1.status, race2.status].sort();
    assert.deepEqual(statuses, [201, 409]);

    const winnerRes = race1.status === 201 ? race1 : race2;
    const loserRes = race1.status === 409 ? race1 : race2;
    const winnerBody = (await winnerRes.json()) as {
      user: { id: string; email: string; name: string };
      workspace: { storageProvider: string; studentProfile: { id: string } };
      sessionToken: string;
    };
    const loserBody = (await loserRes.json()) as { error: string; code?: string };

    assert.equal(winnerBody.user.email, 'aarav.sharma@example.com');
    assert.equal(winnerBody.workspace.storageProvider, 'firestore');
    assert.equal(winnerBody.workspace.studentProfile.id, winnerBody.user.id);
    assert.ok(winnerBody.sessionToken.length >= 32);
    assert.equal(loserBody.code, 'EMAIL_ALREADY_EXISTS');
    assert.ok(winnerRes.headers.get('set-cookie')?.includes('HttpOnly'));

    // 3. Login with wrong password or unknown email returns 401 and NEVER writes accounts/workspaces
    const writesBeforeBadLogin = firestoreEngine.writeCount;
    const badPwRes = await fetch(`${server2.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
      body: JSON.stringify({ email: 'aarav.sharma@example.com', password: 'WrongPassword!' }),
    });
    assert.equal(badPwRes.status, 401);

    const unknownRes = await fetch(`${server2.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
      body: JSON.stringify({ email: 'never.registered@example.com', password: 'StrongPassword#2026' }),
    });
    assert.equal(unknownRes.status, 401);
    assert.equal(
      firestoreEngine.writeCount,
      writesBeforeBadLogin,
      'Failed logins must never write accounts or workspaces'
    );

    // 4. Persist profile + discover + ALL workspace sections on Instance 1
    const authHeadersA = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CareerOS',
      Authorization: `Bearer ${winnerBody.sessionToken}`,
    };

    const profileRes = await fetch(`${server1.baseUrl}/api/profile`, {
      method: 'PUT',
      headers: authHeadersA,
      body: JSON.stringify({
        name: 'Aarav R. Sharma',
        college: 'National Institute of Technology',
        degree: 'B.Tech Computer Science',
        academicYear: 'Junior (Year 3)',
        currentSkills: ['TypeScript', 'Python', 'SQL'],
        interests: ['Distributed Systems', 'AI Engineering'],
        preferredCareerDomains: ['Software Engineering', 'AI & Machine Learning'],
        careerGoals: 'Become a backend & AI systems engineer.',
        preferredLearningStyle: 'Project-Based Building',
        availableStudyHoursPerWeek: 14,
        location: 'Bengaluru, India',
      }),
    });
    assert.equal(profileRes.status, 200);
    const afterProfile = (await profileRes.json()) as any;
    assert.equal(afterProfile.studentProfile.name, 'Aarav R. Sharma');
    assert.equal(afterProfile.studentProfile.onboardingCompleted, true);

    // Save a career & select primary career
    const saveCareerRes = await fetch(`${server1.baseUrl}/api/discover/save`, {
      method: 'POST',
      headers: authHeadersA,
      body: JSON.stringify({ careerId: 'swe_backend' }),
    });
    assert.equal(saveCareerRes.status, 200);

    const primaryRes = await fetch(`${server1.baseUrl}/api/discover/select-primary`, {
      method: 'POST',
      headers: authHeadersA,
      body: JSON.stringify({ careerId: 'swe_backend' }),
    });
    assert.equal(primaryRes.status, 200);
    const afterPrimary = (await primaryRes.json()) as any;
    assert.equal(afterPrimary.discoveryState.primaryCareerId, 'swe_backend');
    assert.ok(afterPrimary.discoveryState.savedCareerIds.includes('swe_backend'));

    // Update ALL remaining workspace sections via PUT /api/workspace
    const updatedRoadmap = {
      ...afterPrimary.roadmap,
      completionPercent: 45,
      milestones: afterPrimary.roadmap.milestones.map((m: any, idx: number) =>
        idx === 0 && Array.isArray(m.tasks) && m.tasks.length > 0
          ? {
              ...m,
              tasks: m.tasks.map((t: any, ti: number) =>
                ti === 0 ? { ...t, completed: true } : t
              ),
            }
          : m
      ),
    };

    const fullWorkspaceUpdate = {
      ...afterPrimary,
      roadmap: updatedRoadmap,
      skills: [
        ...afterPrimary.skills,
        {
          id: 'skill_firestore_1',
          studentId: winnerBody.user.id,
          name: 'System Design',
          category: 'Engineering',
          proficiency: 72,
          level: 'Proficient',
          source: 'project-verified',
          lastUpdatedAt: new Date().toISOString(),
        },
      ],
      learningProgress: [
        {
          id: 'lp_1',
          studentId: winnerBody.user.id,
          skillId: 'skill_firestore_1',
          skillName: 'System Design',
          moduleTitle: 'Designing Data-Intensive Apps',
          platform: 'MIT OCW',
          hoursLogged: 12,
          targetHours: 20,
          completionPercent: 60,
          completed: false,
          lastStudiedAt: new Date().toISOString(),
        },
      ],
      projects: [
        {
          id: 'proj_1',
          studentId: winnerBody.user.id,
          title: 'Distributed Task Scheduler',
          summary: 'Fault-tolerant job queue with retries and metrics.',
          status: 'published',
          difficulty: 'Intermediate',
          careerId: 'swe_backend',
          linkedSkillIds: ['skill_firestore_1'],
          skillsUsed: ['TypeScript', 'Firestore'],
          repositoryUrl: 'https://github.com/example/scheduler',
          updatedAt: new Date().toISOString(),
        },
      ],
      opportunities: [
        {
          id: 'opp_1',
          studentId: winnerBody.user.id,
          title: 'Summer Backend Fellowship',
          organization: 'CloudScale Labs',
          type: 'Fellowship',
          deadline: '2026-04-30',
          saved: true,
          domain: 'Software Engineering',
        },
      ],
      jobApplications: [
        {
          id: 'app_1',
          studentId: winnerBody.user.id,
          opportunityId: 'opp_1',
          company: 'CloudScale Labs',
          roleTitle: 'Backend Intern',
          type: 'Internship',
          stage: 'interview',
          notes: 'Technical round next Tuesday',
          updatedAt: new Date().toISOString(),
        },
      ],
      resumeData: {
        fullName: 'Aarav R. Sharma',
        headline: 'Backend & AI Systems Engineer',
        email: 'aarav.sharma@example.com',
        phone: '+91-9000000000',
        location: 'Bengaluru, India',
        website: 'https://aarav.dev',
        summary: 'CS undergraduate building resilient cloud backends.',
        education: [
          {
            id: 'edu_1',
            institution: 'National Institute of Technology',
            qualification: 'B.Tech Computer Science',
            year: '2023–2027',
          },
        ],
        skills: ['TypeScript', 'Python', 'SQL', 'System Design'],
        projects: [
          {
            id: 'rproj_1',
            title: 'Distributed Task Scheduler',
            category: 'Personal',
            description: 'Built fault-tolerant distributed job scheduler.',
          },
        ],
        achievements: ['Top 5 National Hackathon'],
        certifications: ['Cloud Architecture Foundations'],
        extracurriculars: ['Systems Club Lead'],
        experience: [],
        templateId: 'modern',
        sectionOrder: ['summary', 'education', 'skills', 'projects', 'experience', 'achievements', 'certifications', 'extracurriculars'],
        updatedAt: new Date().toISOString(),
      },
    };

    const wsPutRes = await fetch(`${server1.baseUrl}/api/workspace`, {
      method: 'PUT',
      headers: authHeadersA,
      body: JSON.stringify(fullWorkspaceUpdate),
    });
    assert.equal(wsPutRes.status, 200);

    // 5. Upload a large (> 700 KB) chunked avatar on Instance 1 and fetch it from Instance 2
    const largeAvatarDataUrl = makeValidPngDataUrl(AVATAR_INLINE_MAX_BYTES + 40_000);
    const avatarUpRes = await fetch(`${server1.baseUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: authHeadersA,
      body: JSON.stringify({ dataUrl: largeAvatarDataUrl }),
    });
    assert.equal(avatarUpRes.status, 200);
    const afterAvatar = (await avatarUpRes.json()) as any;
    assert.ok(afterAvatar.studentProfile.avatarUrl?.startsWith('/api/avatars/avatar_'));

    const avatarGetOnInstance2 = await fetch(
      `${server2.baseUrl}${afterAvatar.studentProfile.avatarUrl}`
    );
    assert.equal(avatarGetOnInstance2.status, 200);
    assert.equal(avatarGetOnInstance2.headers.get('content-type'), 'image/png');
    const fetchedAvatarBytes = Buffer.from(await avatarGetOnInstance2.arrayBuffer());
    assert.equal(fetchedAvatarBytes.length, AVATAR_INLINE_MAX_BYTES + 40_000 + 12);

    // 6. Read workspace from Instance 2 (multi-instance / cold restart simulation)
    const wsInstance2Res = await fetch(`${server2.baseUrl}/api/workspace`, {
      headers: { Authorization: `Bearer ${winnerBody.sessionToken}` },
    });
    assert.equal(wsInstance2Res.status, 200);
    const wsInstance2 = (await wsInstance2Res.json()) as any;
    assert.equal(wsInstance2.studentProfile.name, 'Aarav R. Sharma');
    assert.equal(wsInstance2.roadmap.completionPercent, 45);
    assert.ok(wsInstance2.skills.some((s: any) => s.name === 'System Design'));
    assert.equal(wsInstance2.learningProgress.length, 1);
    assert.equal(wsInstance2.projects[0].title, 'Distributed Task Scheduler');
    assert.equal(wsInstance2.opportunities[0].title, 'Summer Backend Fellowship');
    assert.equal(wsInstance2.opportunities[0].saved, true);
    assert.equal(wsInstance2.jobApplications[0].stage, 'interview');
    assert.equal(wsInstance2.jobApplications[0].opportunityId, 'opp_1');
    assert.equal(wsInstance2.resumeData.templateId, 'modern');
    assert.ok(wsInstance2.discoveryState.savedCareerIds.includes('swe_backend'));

    // 7. Logout on Instance 2 revokes session across ALL instances
    const logoutRes = await fetch(`${server2.baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: authHeadersA,
    });
    assert.equal(logoutRes.status, 200);

    const revokedCheck = await fetch(`${server1.baseUrl}/api/workspace`, {
      headers: { Authorization: `Bearer ${winnerBody.sessionToken}` },
    });
    assert.equal(revokedCheck.status, 401);

    // 8. Re-login on Instance 2 retrieves existing account + workspace WITHOUT creating new ones
    const accountDocsBeforeRelogin = Array.from(firestoreEngine.docs.keys()).filter((k) =>
      k.startsWith('accounts/')
    );
    const reloginRes = await fetch(`${server2.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
      body: JSON.stringify({
        email: 'aarav.sharma@example.com',
        password: 'StrongPassword#2026',
      }),
    });
    assert.equal(reloginRes.status, 200);
    const reloginBody = (await reloginRes.json()) as any;
    assert.equal(reloginBody.user.id, winnerBody.user.id);
    assert.equal(reloginBody.user.name, 'Aarav R. Sharma');
    assert.equal(reloginBody.workspace.projects[0].title, 'Distributed Task Scheduler');
    assert.equal(reloginBody.workspace.opportunities[0].title, 'Summer Backend Fellowship');
    assert.equal(reloginBody.workspace.resumeData.headline, 'Backend & AI Systems Engineer');

    const accountDocsAfterRelogin = Array.from(firestoreEngine.docs.keys()).filter((k) =>
      k.startsWith('accounts/')
    );
    assert.deepEqual(accountDocsAfterRelogin, accountDocsBeforeRelogin);

    // 9. Cross-user isolation: User B cannot read or overwrite User A's workspace
    const signupBRes = await fetch(`${server2.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
      body: JSON.stringify({
        name: 'Meera Nair',
        email: 'meera.nair@example.com',
        password: 'MeeraPassword#2026',
      }),
    });
    assert.equal(signupBRes.status, 201);
    const userB = (await signupBRes.json()) as any;
    assert.notEqual(userB.user.id, winnerBody.user.id);
    assert.equal(userB.workspace.projects.length, 0);
    assert.equal(userB.workspace.discoveryState.savedCareerIds.length, 0);

    // User B tries spoofing User A's ID inside PUT /api/workspace
    const spoofRes = await fetch(`${server2.baseUrl}/api/workspace`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'CareerOS',
        Authorization: `Bearer ${userB.sessionToken}`,
      },
      body: JSON.stringify({
        studentProfile: { id: winnerBody.user.id, email: 'aarav.sharma@example.com', name: 'Meera Nair' },
        projects: [
          {
            id: 'proj_b',
            studentId: winnerBody.user.id,
            title: 'Meera Exclusive Project',
            summary: 'Belongs only to User B.',
            status: 'in-progress',
            linkedSkillIds: [],
          },
        ],
      }),
    });
    assert.equal(spoofRes.status, 200);
    const savedB = (await spoofRes.json()) as any;
    assert.equal(savedB.studentProfile.id, userB.user.id);
    assert.equal(savedB.studentProfile.email, 'meera.nair@example.com');
    assert.equal(savedB.projects[0].studentId, userB.user.id);

    // Verify User A's workspace is completely unaffected
    const verifyARes = await fetch(`${server1.baseUrl}/api/workspace`, {
      headers: { Authorization: `Bearer ${reloginBody.sessionToken}` },
    });
    assert.equal(verifyARes.status, 200);
    const verifiedA = (await verifyARes.json()) as any;
    assert.equal(verifiedA.studentProfile.id, winnerBody.user.id);
    assert.equal(verifiedA.projects.length, 1);
    assert.equal(verifiedA.projects[0].title, 'Distributed Task Scheduler');

    // 10. Non-swallowed database error handling: injected Firestore PERMISSION_DENIED -> HTTP 503
    const permErr = new Error('7 PERMISSION_DENIED: Missing or insufficient permissions.') as Error & {
      code?: number;
    };
    permErr.code = 7;
    firestoreEngine.injectedError = permErr;

    const failedWsRes = await fetch(`${server1.baseUrl}/api/workspace`, {
      headers: { Authorization: `Bearer ${reloginBody.sessionToken}` },
    });
    assert.equal(failedWsRes.status, 503);
    const failedBody = (await failedWsRes.json()) as { error: string; code: string };
    assert.equal(failedBody.code, 'STORAGE_PERMISSION_DENIED');
    assert.ok(!JSON.stringify(failedBody).includes('passwordHash'));

    firestoreEngine.injectedError = null;
  } finally {
    await Promise.all([server1.close(), server2.close()]);
  }
});

test('LocalFileStorageAdapter supports local development persistence, duplicate rejection, and restart durability in an isolated temp dir', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'careeros-storage-test-'));
  try {
    const adapter1 = new LocalFileStorageAdapter(tmpDir);
    const server1 = await startTestHttpServer(createCareerOSApp(adapter1));

    try {
      const signup = await fetch(`${server1.baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
        body: JSON.stringify({
          name: 'Local Dev Student',
          email: 'local.student@example.com',
          password: 'LocalPassword#123',
        }),
      });
      assert.equal(signup.status, 201);
      const signupData = (await signup.json()) as any;

      const dup = await fetch(`${server1.baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
        body: JSON.stringify({
          name: 'Duplicate Student',
          email: 'LOCAL.STUDENT@example.com',
          password: 'AnotherPassword#123',
        }),
      });
      assert.equal(dup.status, 409);

      const saveCareer = await fetch(`${server1.baseUrl}/api/discover/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'CareerOS',
          Authorization: `Bearer ${signupData.sessionToken}`,
        },
        body: JSON.stringify({ careerId: 'swe_fullstack' }),
      });
      assert.equal(saveCareer.status, 200);
    } finally {
      await server1.close();
    }

    // Simulated process restart with a fresh adapter reading the same local dir
    const adapter2 = new LocalFileStorageAdapter(tmpDir);
    const server2 = await startTestHttpServer(createCareerOSApp(adapter2));
    try {
      const login = await fetch(`${server2.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CareerOS' },
        body: JSON.stringify({
          email: 'local.student@example.com',
          password: 'LocalPassword#123',
        }),
      });
      assert.equal(login.status, 200);
      const loginData = (await login.json()) as any;
      assert.ok(loginData.workspace.discoveryState.savedCareerIds.includes('swe_fullstack'));
    } finally {
      await server2.close();
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('FirestoreStorageAdapter direct unit checks: DuplicateEmailError & StorageOperationError types', async () => {
  const engine = new InMemoryFirestoreEngine();
  const adapter = new FirestoreStorageAdapter({
    projectId: DEFAULT_FIRESTORE_PROJECT_ID,
    client: engine.createClient(),
  });

  const dummyWorkspace: WorkspaceState = {
    schemaVersion: 2,
    studentProfile: {
      id: 'usr_111111111111',
      name: 'Test',
      email: 'dup@example.com',
      college: '',
      degree: '',
      academicYear: '',
      currentSkills: [],
      interests: [],
      preferredCareerDomains: [],
      careerGoals: '',
      preferredLearningStyle: '',
      availableStudyHoursPerWeek: 8,
      location: '',
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    careerGoals: [],
    skills: [],
    roadmap: {
      id: 'rm_1',
      studentId: 'usr_111111111111',
      goalId: 'g_1',
      title: 'Roadmap',
      isPersonalized: false,
      generationState: 'awaiting-generation',
      completionPercent: 0,
      milestones: [],
      updatedAt: new Date().toISOString(),
    },
    learningProgress: [],
    projects: [],
    opportunities: [],
    professionalProfile: {
      id: 'pp_1',
      studentId: 'usr_111111111111',
      headline: '',
      resumeReadyPercent: 0,
      portfolioPublished: false,
      linkedinConnected: false,
      githubConnected: false,
      updatedAt: new Date().toISOString(),
    },
    jobApplications: [],
    recommendations: [],
    activities: [],
    notifications: [],
    discoveryState: {
      primaryCareerId: null,
      savedCareerIds: [],
      comparedCareerIds: [],
      viewedCareerIds: [],
      transferredGapCareerId: null,
      transferredGapSkills: [],
      lastUpdatedAt: new Date().toISOString(),
    },
    storageProvider: 'firestore' as const,
    lastSyncedAt: new Date().toISOString(),
  };

  await adapter.createAccountWithWorkspace(
    {
      id: 'usr_111111111111',
      email: 'dup@example.com',
      name: 'First',
      passwordSalt: 'a'.repeat(32),
      passwordHash: 'b'.repeat(128),
      createdAt: new Date().toISOString(),
    },
    dummyWorkspace
  );

  await assert.rejects(
    () =>
      adapter.createAccountWithWorkspace(
        {
          id: 'usr_222222222222',
          email: 'DUP@example.com',
          name: 'Second',
          passwordSalt: 'c'.repeat(32),
          passwordHash: 'd'.repeat(128),
          createdAt: new Date().toISOString(),
        },
        {
          ...dummyWorkspace,
          studentProfile: { ...dummyWorkspace.studentProfile, id: 'usr_222222222222' },
        }
      ),
    DuplicateEmailError
  );

  engine.injectedError = Object.assign(new Error('14 UNAVAILABLE: transient'), { code: 14 });
  await assert.rejects(() => adapter.getWorkspace('usr_111111111111'), StorageOperationError);
});
