export const API =
  (import.meta as any).env?.VITE_API_BASE
    ? `${(import.meta as any).env.VITE_API_BASE}/api`
    : `/api`;

export type Creds = { email?: string; password?: string };

export function saveCreds(email: string, password: string) {
  localStorage.setItem('auth_plain', JSON.stringify({ email, password }));
}
export function clearCreds() {
  localStorage.removeItem('auth_plain');
}
export function getCreds(): Creds {
  try { return JSON.parse(localStorage.getItem('auth_plain') || '{}'); }
  catch { return {}; }
}

/** fetch con headers X-Email/X-Password si existen en localStorage */
export async function apiFetch(input: string, init: RequestInit = {}) {
  const creds = getCreds();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init.headers as Record<string, string> ?? {}),
  };
  if (creds.email && creds.password) {
    headers['X-Email'] = creds.email;
    headers['X-Password'] = creds.password;
  }
  const res = await fetch(input, { ...init, headers });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  return res;
}
