// Prototype configuration. Change values here; nothing else needs editing.
// Copy is in src/lib/copy.ts. Brand tokens are in src/theme/index.ts.

export const MIN_VOUCHES = 2;
export const PRICE_LABEL = 'A$99';
export const PRICE_PER_WEEK_LABEL = 'A$1.90';
export const MEMBERSHIP_MONTHS = 12;
export const INTROS_PER_WEEK = 3;

// Link to the 10-question survey. Empty until the founders supply it.
export const SURVEY_URL = 'https://crux-survey.vercel.app';

// Public URL of the deployed web build, with no trailing slash. Used in the share
// sheet text. Empty until deployed.
export const PROTOTYPE_URL = 'https://crux-prototype-eta.vercel.app';

// How long a tester can use the prototype before the end card appears.
export const END_CARD_AFTER_MINUTES = 10;

// Demo timings, in milliseconds.
export const SELFIE_CHECK_MS = 1000;
export const VOUCH_ARRIVES_MS = 2000;
export const CHAT_REPLY_MS = 1400;
