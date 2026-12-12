// Everything the server reads from its surroundings, in one place. Nothing secret is
// written in this file: real values come from the host's settings.
const env = process.env;
const flag = (v: string | undefined, fallback = false) => (v === undefined ? fallback : v === '1' || v === 'true');

export const config = {
  databaseUrl: env.DATABASE_URL ?? 'postgres://postgres@127.0.0.1:5433/nudge_dev',
  port: Number(env.PORT ?? 8787),
  // Where the app lives, used to build invitation links.
  appUrl: (env.APP_URL ?? 'http://localhost:8081').replace(/\/$/, ''),
  // Websites allowed to call this server from a browser. Native apps are not affected.
  allowedOrigins: (env.ALLOWED_ORIGINS ?? 'http://localhost:8081,http://localhost:4173').split(',').map((s) => s.trim()).filter(Boolean),
  // While true, the sign-in code is returned to the caller instead of being texted.
  // For development and automated tests only. Must be off in production.
  devCodes: flag(env.DEV_CODES),
  // Closed testing, before a text message provider is connected. Someone who gives this
  // code on the sign-in screen is shown their sign-in code instead of being texted it.
  // Anyone without it cannot sign in at all. Remove it once texts are switched on.
  testAccessKey: env.TEST_ACCESS_KEY ?? '',
  // While true, a suggested pair that fits both people's preferences is shown without a
  // person at Nudge checking it first. The pilot plan is to check each one by hand.
  autoApprove: flag(env.AUTO_APPROVE),
  // While true, photos show as soon as they are uploaded. Otherwise staff approve each one.
  autoApprovePhotos: flag(env.AUTO_APPROVE_PHOTOS),
  // How many requests one person, or one address, may make in a minute. 0 turns the limit off.
  requestsPerMinute: Number(env.REQUESTS_PER_MINUTE ?? (env.NODE_ENV === 'production' ? 120 : 0)),
  // How many sign-in codes one address may ask for in an hour.
  codesPerHour: Number(env.CODES_PER_HOUR ?? (env.NODE_ENV === 'production' ? 10 : 0)),
  paymentUrl: env.PAYMENT_URL ?? '',
  priceCents: Number(env.PRICE_CENTS ?? 4900),
  currency: env.PRICE_CURRENCY ?? 'NZD',
  invitationDays: 14,
  sessionDays: 90,
  codeMinutes: 10,
  maxPhotos: 12,
  maxPhotoBytes: 3 * 1024 * 1024,
  maxMeetInvitesPerLine: 10,
  consentVersion: env.CONSENT_VERSION ?? '2026-12-02',
  sms: { accountSid: env.TWILIO_ACCOUNT_SID ?? '', authToken: env.TWILIO_AUTH_TOKEN ?? '', from: env.TWILIO_FROM ?? '' },
  staffAlertWebhook: env.STAFF_ALERT_WEBHOOK ?? '',
  // The team's second step. Staff sign in with their phone, then give this passphrase.
  // With no passphrase set, the staff tool only works on a test server (DEV_CODES on).
  staffKey: env.STAFF_KEY ?? '',
  // Signs the short-lived addresses photos are fetched from. Must be set, long and random, in production.
  photoSecret: env.PHOTO_SECRET ?? 'development-only-photo-secret',
};
export type Config = typeof config;
