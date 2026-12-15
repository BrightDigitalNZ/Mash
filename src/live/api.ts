// The app's line to the Nudge server. When EXPO_PUBLIC_API_URL is set at build time the app
// is "live": real accounts, real people. When it is not set, the app runs as the clickable
// demo with made-up data, exactly as before.
import { useStore } from '@/store';

export const API = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export const LIVE = API.length > 0;

export class ApiError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}

export async function api<T = any>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const token = useStore.getState().token;
  let res: Response;
  try {
    res = await fetch(API + path, {
      method,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'offline');
  }
  let json: any = null;
  try { json = await res.json(); } catch { /* no body */ }
  if (!res.ok) {
    // The server no longer recognises this sign-in: forget it, and the app shows the door.
    if (res.status === 401 && token && json?.error === 'sign_in_needed') useStore.getState().reset();
    throw new ApiError(res.status, json?.error ?? 'server_error');
  }
  return json as T;
}

// Closed testing: add the tester code to a link before it is shared, so whoever opens it
// is let straight in. Does nothing once the code is no longer needed.
export function withTester(url: string): string {
  const code = useStore.getState().testerCode;
  return code ? `${url}${url.includes('#') ? '&' : '#'}t=${code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}` : url;
}

// A photo address from the server is a path. Local demo photos are keys.
export const isRemotePhoto = (key: string | undefined) => !!key && key.startsWith('/photos/');
export const photoUri = (path: string) => API + path;

// What to say when something goes wrong, in words a person would use.
export function sayError(e: unknown): string {
  const code = e instanceof ApiError ? e.code : 'server_error';
  const words: Record<string, string> = {
    offline: "Can't reach Nudge. Check your connection and try again.",
    phone_not_valid: 'That number does not look right. Include the country code, like +64 21 123 4567.',
    wait_a_moment: 'We just sent a code. Give it 30 seconds.',
    code_not_valid: 'That code is not right, or it has expired. Ask for a new one.',
    date_of_birth_needed: 'We need your date of birth.',
    date_of_birth_not_valid: 'That date does not look right. Use day, month and year.',
    adults_only: 'Nudge is for people aged 18 and over.',
    account_suspended: 'This account is suspended. Contact us if you think that is a mistake.',
    ended: 'This link has ended.',
    own_link: 'That is your own link. Send it to a friend.',
    membership_needed: 'Join to see this person.',
    photo_too_large: 'That photo is too large. Try a smaller one.',
    photo_limit: 'You have reached the limit of 12.',
    too_many: 'That is the limit for now.',
    slow_down: 'Too many tries. Give it a minute.',
    test_access_needed: 'That tester code is not right.',
    sign_in_closed: 'Sign-in is not open yet.',
  };
  return words[code] ?? 'Something went wrong. Please try again.';
}
