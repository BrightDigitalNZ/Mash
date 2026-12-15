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
// A photo address that works for one viewer for one hour, so an image can load without the
// sign-in token ever appearing in an address. The server still checks, on every fetch, that
// this viewer may see this photo right now.
export function signPhoto(secret: string, photoId: string, viewerId: string, now = Date.now()): string {
  const e = Math.floor(now / 1000) + 3600;
  const s = crypto.createHmac('sha256', secret).update(`${photoId}.${viewerId}.${e}`).digest('base64url');
  return `/photos/${photoId}?v=${viewerId}&e=${e}&s=${s}`;
}
export function checkPhotoSignature(secret: string, photoId: string, viewerId: string, e: string, s: string): boolean {
  if (!/^\d+$/.test(e) || Number(e) < Date.now() / 1000) return false;
  const want = crypto.createHmac('sha256', secret).update(`${photoId}.${viewerId}.${e}`).digest('base64url');
  return want.length === s.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(s));
}
// Compares two secrets without giving away how much of a guess was right.
export function sameSecret(given: string, want: string): boolean {
  // People type these on a phone: capitals, commas, extra spaces and dashes are all ignored.
  const plain = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '');
  const a = crypto.createHash('sha256').update(plain(given)).digest();
  const b = crypto.createHash('sha256').update(plain(want)).digest();
  return crypto.timingSafeEqual(a, b);
}
export const days = (n: number) => new Date(Date.now() + n * 86_400_000);
export const minutes = (n: number) => new Date(Date.now() + n * 60_000);
