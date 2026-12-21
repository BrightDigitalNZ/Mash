// Prototype configuration. Change values here; nothing else needs editing.
// Copy is in src/lib/copy.ts. Brand tokens are in src/theme/index.ts.

// The name shown in the legal pages. Nudge is the founders' working title, adopted on
// 2 December 2026. The name on every other screen is in src/lib/copy.ts.
export const APP_NAME = 'Nudge';

// Details the legal pages need before they can be final. Square brackets mark what is
// still to be supplied.
export const LEGAL = {
  company: 'Enclosure Bay Limited',
  address: '[registered address], New Zealand',
  email: 'kanealexander@gmail.com',
  privacyOfficer: 'Kane McErvale',
};

export const MIN_VOUCHES = 2;
// The proposition (founders, 2 December 2026): one price to meet your match, guaranteed.
// There is no time limit, so there is no term and no weekly figure. No country letter in
// front of the dollar sign: it is $49 in Australia and $49 in New Zealand, each in the
// local currency.
export const PRICE_LABEL = '$49';
// The launch offer (founders, 2 December 2026): $49 is the price for the first 100
// members. After that the price is the regular one below. The membership screen shows
// the regular price struck through, and says plainly that it is the price to come.
export const REGULAR_PRICE_LABEL = '$99';
export const LAUNCH_MEMBERS = 100;
// There is no weekly limit: people go at their own pace. In the demo each friend who
// replies brings this many intros, with a floor of MIN_INTROS so the first look is not thin.
export const INTROS_PER_FRIEND = 2;
export const MIN_INTROS = 3;

// Link to the 10-question survey. Empty until the founders supply it.
export const SURVEY_URL = 'https://crux-survey.vercel.app';

// Public URL of the deployed web build, with no trailing slash. Used in the share
// sheet text. Empty until deployed.
export const PROTOTYPE_URL = 'https://crux-prototype-eta.vercel.app';
// The live app, for links people share from it.
export const LIVE_APP_URL = 'https://nudge-intros.vercel.app';


// Demo timings, in milliseconds.
export const SELFIE_CHECK_MS = 1000;
export const VOUCH_ARRIVES_MS = 2000;
export const CHAT_REPLY_MS = 1400;
