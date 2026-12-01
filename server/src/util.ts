import crypto from 'node:crypto';

export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
// A long random code for links and sign-in tokens. 32 bytes cannot be guessed.
export const randomCode = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url');
export const sixDigits = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');

// Phone numbers are kept in the international form: a plus sign and 8 to 15 digits.
export function normalisePhone(raw: string): string | null {
  const p = raw.replace(/[\s()\-.]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;
}

export function ageOn(dob: string, today = new Date()): number {
  const [y, m, d] = dob.split('-').map(Number);
  let age = today.getUTCFullYear() - y;
  if (today.getUTCMonth() + 1 < m || (today.getUTCMonth() + 1 === m && today.getUTCDate() < d)) age -= 1;
  return age;
}
export function validDate(dob: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return false;
  const t = new Date(dob + 'T00:00:00Z');
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === dob;
}

// An error the caller can show: a short code, an HTTP status and nothing internal.
export class Fail extends Error {
  constructor(public status: 400 | 401 | 403 | 404 | 409 | 413 | 429, public code: string) { super(code); }
}
export const days = (n: number) => new Date(Date.now() + n * 86_400_000);
export const minutes = (n: number) => new Date(Date.now() + n * 60_000);
