import { API, apiFetch, saveCreds, clearCreds } from './api';

export async function loginPlain(email: string, password: string) {
  const res = await fetch(`${API}/plain/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    let msg = 'Login failed';
    try { const j = await res.json(); msg = j?.message || msg; } catch {}
    throw new Error(msg);
  }
  saveCreds(email, password);
}

export async function registerPlain(name: string, email: string, password: string) {
  const res = await fetch(`${API}/plain/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) {
    let msg = 'Registro falló';
    try { const j = await res.json(); msg = j?.message || msg; } catch {}
    throw new Error(msg);
  }
  // Auto-login: guardamos credenciales para siguientes llamadas
  saveCreds(email, password);
}

export async function mePlain() {
  const res = await apiFetch(`${API}/plain/me`);
  if (!res.ok) return null;
  return res.json();
}

export { clearCreds };
