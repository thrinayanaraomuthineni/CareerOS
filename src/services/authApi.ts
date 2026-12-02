import type { AuthUserAccount, WorkspaceState } from '../types/domain';
import {
  buildAuthHeaders,
  clearSessionToken,
  setSessionToken,
} from './sessionToken';

export interface AuthMeResponse {
  authenticated: boolean;
  user: AuthUserAccount | null;
  sessionToken?: string | null;
  hasLegacyData: boolean;
}

export interface AuthSuccessResponse {
  user: AuthUserAccount;
  workspace: WorkspaceState;
  sessionToken?: string;
}

export async function fetchAuthMe(): Promise<AuthMeResponse> {
  const res = await fetch('/api/auth/me', {
    headers: buildAuthHeaders(),
    credentials: 'same-origin',
  });
  if (!res.ok) {
    clearSessionToken();
    return { authenticated: false, user: null, sessionToken: null, hasLegacyData: false };
  }
  const payload = (await res.json()) as AuthMeResponse;
  if (payload.authenticated && payload.sessionToken) {
    setSessionToken(payload.sessionToken);
  } else if (!payload.authenticated) {
    clearSessionToken();
  }
  return payload;
}

export async function signupWithEmail(params: {
  name: string;
  email: string;
  password: string;
  importLegacyData?: boolean;
}): Promise<AuthSuccessResponse> {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify(params),
  });
  const payload = (await res.json().catch(() => null)) as
    | (AuthSuccessResponse & { error?: string })
    | null;
  if (!res.ok || !payload?.user) {
    throw new Error(payload?.error || 'Could not create your account. Please try again.');
  }
  if (payload.sessionToken) {
    setSessionToken(payload.sessionToken);
  }
  return payload;
}

export async function loginWithEmail(params: {
  email: string;
  password: string;
}): Promise<AuthSuccessResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify(params),
  });
  const payload = (await res.json().catch(() => null)) as
    | (AuthSuccessResponse & { error?: string })
    | null;
  if (!res.ok || !payload?.user) {
    throw new Error(payload?.error || 'Invalid email or password.');
  }
  if (payload.sessionToken) {
    setSessionToken(payload.sessionToken);
  }
  return payload;
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
    });
  } finally {
    clearSessionToken();
  }
}

export async function uploadProfileAvatarDataUrl(dataUrl: string): Promise<WorkspaceState> {
  const res = await fetch('/api/profile/avatar', {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify({ dataUrl }),
  });
  const payload = (await res.json().catch(() => null)) as
    | (WorkspaceState & { error?: string })
    | null;
  if (!res.ok || !payload?.studentProfile) {
    throw new Error(payload?.error || 'Unable to upload profile picture.');
  }
  return payload;
}

export async function deleteProfileAvatar(): Promise<WorkspaceState> {
  const res = await fetch('/api/profile/avatar', {
    method: 'DELETE',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
  });
  const payload = (await res.json().catch(() => null)) as
    | (WorkspaceState & { error?: string })
    | null;
  if (!res.ok || !payload?.studentProfile) {
    throw new Error(payload?.error || 'Unable to remove profile picture.');
  }
  return payload;
}
