const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  childId: string | null;
}

export interface CookieAuthResponse {
  tokenType?: string;
  expiresIn?: string;
  user: AuthUser;
  child?: { id: string; displayName: string; avatarEmoji: string };
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

// Web auth is cookie-based only (HttpOnly cookies set by the API).
// Tokens are NEVER stored in localStorage/sessionStorage or returned to JS here.
const refreshInFlight = new Map<string, Promise<boolean>>();

function refreshOnce(kind: string): Promise<boolean> {
  const existing = refreshInFlight.get(kind);
  if (existing) return existing;
  const promise = (async (): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-bobby-client': 'web',
          ...(kind === 'parent' || kind === 'child' ? { 'x-bobby-audience': kind } : {}),
        },
        body: JSON.stringify({}),
      });
      return res.ok;
    } catch { return false; } finally { refreshInFlight.delete(kind); }
  })();
  refreshInFlight.set(kind, promise);
  return promise;
}

export async function apiFetch<T>(path: string, opts: { method?: string; body?: unknown; tokenKind?: 'parent' | 'child'; public?: boolean; noRefresh?: boolean } = {}): Promise<T> {
  const run = async (): Promise<Response> => fetch(`${API_URL}${path}`, {
    method: opts.method ?? 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-bobby-client': 'web',
      ...(opts.tokenKind ? { 'x-bobby-audience': opts.tokenKind } : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  let res = await run();
  if (res.status === 401 && !opts.public && opts.tokenKind && !opts.noRefresh) {
    // HttpOnly cookies are invisible to JS (document.cookie), so we cannot gate
    // refresh on cookie presence. Instead, data calls rotate once (single-flight);
    // session probes pass noRefresh so signed-out visits don't storm /auth/refresh.
    const refreshed = await refreshOnce(opts.tokenKind);
    if (refreshed) res = await run();
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (Array.isArray(data?.message)) message = data.message.join('، ');
      else if (typeof data?.message === 'string') message = data.message;
    } catch { /* keep default */ }
    throw new ApiError(res.status, message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function apiStreamFetch(path: string, body: unknown, tokenKind: 'parent' | 'child' = 'child'): Promise<Response> {
  const run = () => fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'x-bobby-client': 'web',
      'x-bobby-audience': tokenKind,
    },
    body: JSON.stringify(body),
  });
  let res = await run();
  if (res.status === 401) {
    const refreshed = await refreshOnce(tokenKind);
    if (refreshed) res = await run();
  }
  return res;
}

/** Current parent/staff identity from the HttpOnly session (null when signed out). */
export async function fetchParentMe(): Promise<any | null> {
  try { return await apiFetch<any>('/auth/me', { tokenKind: 'parent' }); } catch { return null; }
}

/** Current child identity/profile from the child-scoped session (null when none). */
export async function fetchChildMe(): Promise<any | null> {
  // Child sessions are HttpOnly-cookie based; the lightweight (non-sensitive) selected
  // child id is kept in sessionStorage by the parent page after /select so guards can
  // bootstrap. The authoritative profile is always re-fetched from the API.
  try {
    const id = typeof window !== 'undefined' ? sessionStorage.getItem('bobby-child-id') : null;
    if (!id) return null;
    return await apiFetch<any>(`/children/${id}`, { tokenKind: 'child' }).catch(() => null);
  } catch { return null; }
}

/** Legacy shim: old child profile cache is no longer used; kept no-op for compatibility. */
export const childProfileCache = {
  get: (): any | null => null,
  set: (_v: any) => { /* cookie session is authoritative; intentionally not persisted */ },
  clear: () => { /* no-op */ },
};

export function speak(text: string, lang: 'ar' | 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : 'ar-EG';
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
}
