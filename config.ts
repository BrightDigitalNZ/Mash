// Prototype configuration. Change values here; nothing else needs editing.
// Copy is in src/lib/copy.ts. Brand tokens are in src/theme/index.ts.

export const MIN_VOUCHES = 2;
export const PRICE_LABEL = 'A$99';
// On screen the fee is "once, until you've found your person". The term below is for the
// terms and conditions, and the weekly figure is no longer shown.
export const PRICE_PER_WEEK_LABEL = 'A$1.90';
export const MEMBERSHIP_MONTHS = 12;
// There is no weekly limit: people go at their own pace. In the demo each friend who
// replies brings this many intros, with a floor of MIN_INTROS so the first look is not thin.
export const INTROS_PER_FRIEND = 2;
export const MIN_INTROS = 3;

// Link to the 10-question survey. Empty until the founders supply it.
export const SURVEY_URL = 'https://crux-survey.vercel.app';

// Public URL of the deployed web build, with no trailing slash. Used in the share
// sheet text. Empty until deployed.
export const PROTOTYPE_URL = 'https://crux-prototype-eta.vercel.app';

// After this many minutes a small banner appears at the bottom of every screen, linking to
// the survey. It never interrupts: the tester taps it when they are ready.
export const FEEDBACK_BANNER_AFTER_MINUTES = 5;

// Demo timings, in milliseconds.
export const SELFIE_CHECK_MS = 1000;
export const VOUCH_ARRIVES_MS = 2000;
export const CHAT_REPLY_MS = 1400;
