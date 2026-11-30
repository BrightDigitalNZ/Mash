// Every line of on-screen copy. Plain, warm, short. A friend talking, not a brand.
// Never names another dating app. No exclamation marks in buttons.
//
// Wording rule (30 November 2026, from the founders): the word "vouch" is not used on
// screen. A friend "introduces" you, and what they write is their "line" about you.

export const copy = {
  wordmark: 'crux',
  tagline: 'INTRODUCED. NOT SWIPED.',
  oneLine: 'The dating app where your friends introduce you.',
  prototypeLabel: 'Prototype. Demo data. Nothing you type leaves your phone.',

  welcome: {
    single: "I'm single",
    friend: 'Introduce a friend',
    what: 'How it works',
    soundOn: 'Play sound',
    soundOff: 'Mute',
    cards: [
      { title: '1. Friends introduce you.', body: "Each writes one line on why you're worth meeting. Ask as many as you like. Two is enough to start." },
      { title: '2. You get three intros a week.', body: 'Each person comes with what their friend said. No strangers, no swiping.' },
      { title: '3. Say hi if you like them.', body: 'If they say hi too, you chat and plan a date.' },
    ],
  },

  // The first screen after "I'm single". One made-up example, never a real member:
  // Crux is curated, so nobody is on show before you are introduced.
  example: {
    title: 'Three intros a week. Each one looks like this.',
    tag: 'Example',
    name: 'Alex, 31',
    line: 'Kind, sharp, terrible at mini golf. The friend everyone calls first.',
    by: 'Introduced by Priya',
    how: 'Uni friends, 8 years',
    points: [
      'Every intro is a friend of a friend.',
      "No browsing. You only see the people you're introduced to, and only they see you.",
      'It starts with your friends introducing you. Two is enough.',
    ],
    cta: 'Get started',
  },

  about: {
    title: 'First, the basics',
    firstName: 'Your first name',
    iAm: "I'm a",
    wants: "I'd like to meet",
    cta: 'Next',
    verify: 'Crux is 18+ only. In the real app we check your number and a selfie first.',
  },

  friends: {
    title: 'Get introduced',
    body: "Ask friends who know you well. Each writes one line on why you're worth meeting. Ask as many as you like. You need at least two to start.",
    share: 'Send your link',
    shareText: "Hey! I'm trying Crux, a dating app where friends introduce friends. Would you write a line about me? Takes a minute.",
    ask: 'Ask',
    writing: 'Writing',
    keep: 'Keep',
    hide: 'Hide',
    kept: 'On your profile',
    hidden: 'Hidden',
    approveNote: 'Nothing shows on your profile until you keep it. You can ask more friends any time.',
    introducedBy: (names: string[]) => (names.length ? `Introduced by ${joinNames(names)}` : ''),
    cta: 'Continue',
    sim: 'In the demo, a friend replies a moment after you ask.',
  },

  blurb: {
    title: "Here's how we'd introduce you",
    label: 'Drafted by AI from what your friends said',
    consent: 'Crux uses AI to draft this from what your friends said. You approve every word.',
    tones: { warm: 'Warm', funny: 'Funny', straight: 'Straight' } as const,
    use: 'Use this',
    another: 'Try another',
    edit: 'Edit',
    save: 'Save',
    editTitle: 'Edit your intro',
    sim: 'In the demo the draft comes from a template, not a live AI call.',
  },

  profile: {
    title: 'Edit profile',
    firstName: 'First name',
    city: 'City',
    gender: "I'm a",
    wants: "I'd like to meet",
    photos: 'Photos',
    photosSim: 'Demo photos. In the real app you choose from your own.',
    cta: 'Save',
    dealBreakers: 'Deal-breakers',
    more: 'More about you',
  },

  dealBreakers: {
    title: 'Only answer what matters to you.',
    body: 'You can only filter on things you have answered yourself.',
    skip: 'Clear all',
    cta: 'Save',
  },

  more: {
    title: 'More about you',
    body: 'All optional. Add what you like, skip the rest.',
    cta: 'Save',
  },

  m1: {
    title: 'Introduce a friend',
    body: "Tell their future date why they're worth meeting.",
    firstName: 'Their first name',
    how: 'How you know them',
    line: 'Your line about them',
    starters: ['The thing about them is', 'Call them when', 'They are the friend who', 'Nobody is better at'],
    note: 'Your first name will show on their profile. Introducing friends stays free forever.',
    cta: 'Send the invite',
    shareText: "I just wrote you an introduction on Crux. It's a dating app where friends introduce friends. Have a look:",
  },

  m2: {
    title: (name: string) => `${name} introduced you`,
    body: "They think you'd be great to meet. Here's what they said.",
    accept: 'Accept and join',
    notNow: 'Not now',
    note: 'Accept to join Crux. Their line waits for your OK before anyone sees it.',
    preview: (name: string) => `This is what ${name} will see when they open your invite.`,
    previewDone: 'Done',
  },

  m3: {
    title: "Friends you've introduced",
    empty: "You haven't introduced anyone yet.",
    status: { invited: 'Invited', joined: 'Joined', live: 'Live' } as const,
    cta: 'Introduce another friend',
    first: 'Introduce a friend',
    note: "You'll never see who your friends are matched with.",
    pairingCard: 'Crux thinks two people you know could work.',
    workedCard: 'Both of them agreed to tell you.',
  },

  m4: {
    title: 'A pairing for you',
    body: (a: string, b: string) => `We think ${a} and ${b} could work. You know both. Agree?`,
    yes: 'Yes, introduce them',
    no: 'Not these two',
    sim: 'In the real app, Crux suggests pairs from friends you have introduced.',
  },

  m5: {
    title: 'Your intro worked',
    body: (a: string, b: string) => `${a} and ${b} went on a date. They both said it was great.`,
    note: 'They both agreed to tell you. That is the only reason you are seeing this.',
    cta: 'Introduce another friend',
    done: 'Done',
  },

  intros: {
    heading: (n: number) => (n === 1 ? '1 new intro this week' : `${n} new intros this week`),
    sub: 'The odds are stacked in your favour.',
    notForMe: 'Not for me',
    sayHi: 'Say hi',
    empty: "That's this week's intros. More arrive Monday.",
    seeProfile: 'See full profile',
    locked: 'Your intros start once two friends have introduced you.',
    lockedSub: 'Until then nobody sees you, and you see nobody. Each intro will look like this.',
    lockedCta: 'Get introduced',
    // Before joining: the friend's line is the tease. Names and faces stay hidden, including
    // the name of the friend who introduced them, so nobody can go around Crux to get the intro.
    paywallHeading: (n: number) => (n === 1 ? '1 intro is waiting for you' : `${n} intros are waiting for you`),
    paywallSub: "Here's what a friend says about each. Join to see who they are.",
    paywallChip: 'Name and face unlock when you join',
    paywallPill: 'Introduced by a friend',
    paywallCta: 'See who they are',
  },

  profileView: {
    mutual: (n: number) => (n === 1 ? '1 mutual friend' : `${n} mutual friends`),
    sayHiTo: (name: string) => `Say hi to ${name}`,
    noPhotos: 'No photos yet. Add some in Edit profile.',
  },

  pass: {
    title: (name: string) => `Know someone who would suit ${name}?`,
    body: 'Passing on is free. They see the same card you did.',
    passOn: (gender: string) => `Pass ${pronoun(gender)} on`,
    noThanks: 'No thanks',
    shareText: (name: string) => `I saw ${name} on Crux and thought of you. A friend introduced ${name}, so there is a reference. Have a look:`,
    notedTitle: 'Noted.',
    notedBody: (name: string) => `${name} won't know. Nobody is told why.`,
  },

  membership: {
    title: 'Crux membership',
    price: (price: string, months: number, week: string) => `${price} once. ${months} months. No monthly fee. About ${week} a week.`,
    ticks: ['See who your intros are, and say hi to any of them', 'Pause any time you are dating someone', 'Introducing friends stays free forever'],
    pay: (price: string) => `Pay ${price} once`,
    notNow: 'Not now',
    simTitle: 'This is a prototype.',
    simBody: 'No payment was taken.',
    simCta: 'Continue',
  },

  match: {
    title: 'You both said hi',
    body: (a: string, b: string, via: string) => `${a} and ${b}, connected through ${via}.`,
    tell: (via: string) => `Let ${via} know you matched?`,
    tellNote: (gender: string) => `${subject(gender)} only hears if you both agree. ${subject(gender)} never sees your chats.`,
    chat: 'Start chatting',
    back: 'Back to intros',
  },

  chat: {
    via: (via: string) => `Via ${via}`,
    placeholder: 'Say something',
    plan: 'Plan a date',
    planSub: 'Suggest a time and place',
    sim: 'Replies are scripted in the demo.',
  },

  plan: {
    title: (name: string) => `Drinks with ${name}`,
    day: 'Day',
    time: 'Time',
    venue: 'Venue',
    share: 'Share plan with a friend',
    shareNote: (friend: string) => `${friend} will see where and when. Nothing else.`,
    cta: (name: string) => `Send to ${name}`,
    sent: (name: string) => `Sent to ${name}.`,
    afterTitle: 'Plan sent',
    afterBody: 'In the real app, Crux checks in with you after the date.',
    afterCta: 'Skip ahead to after the date',
  },

  feedback: {
    title: (day: string) => `How was ${day}?`,
    note: 'Only Crux sees this.',
    options: { loved: 'Loved it, seeing them again', nice: 'Nice, not a match', wrong: "Something wasn't right" } as const,
  },

  end: {
    title: "That's the prototype.",
    body: 'Two minutes of your opinion would help us a lot.',
    cta: 'Tell us what you think',
    later: 'Keep looking around',
    noSurvey: 'The survey link is not set yet.',
  },

  me: {
    viewAs: 'How others see you',
    edit: 'Edit profile',
    card: 'Shareable card',
    cardNote: 'When this is on, someone who passes on your intro can send your card to a friend.',
    cardPreview: 'This is the card a friend can pass on.',
    membership: 'Membership',
    free: 'Not a member yet. Join to see who your intros are.',
    paid: (price: string) => `Member. ${price} paid once.`,
    theme: 'Dark mode',
    reset: 'Reset demo',
    resetConfirm: 'Clear everything and start again?',
    survey: 'Tell us what you think',
    notSetUp: "You haven't set up a profile yet.",
    setUp: "I'm single",
  },

  tabs: { intros: 'Intros', friends: 'Friends', chats: 'Chats', me: 'Me' },
  chats: { title: 'Chats', empty: 'When you both say hi, the chat opens here.' },
  back: 'Back',
  cancel: 'Cancel',
  share: { copied: 'Copied. Paste it into a message.', unavailable: 'Sharing is not available here. On a phone this opens the share sheet.' },
};

export function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function pronoun(g: string) {
  return g === 'woman' ? 'her' : g === 'man' ? 'him' : 'them';
}
export function subject(g: string) {
  return g === 'woman' ? 'She' : g === 'man' ? 'He' : 'They';
}
// The demo friends' genders, for pronouns in copy.
const FRIEND_GENDER: Record<string, string> = { Priya: 'woman', Tom: 'man', Sam: 'man', Jess: 'woman', Ava: 'woman', Lucia: 'woman' };
export function gender(name: string) {
  return FRIEND_GENDER[name] ?? 'non-binary';
}
