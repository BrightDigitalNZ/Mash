// Every line of on-screen copy. Plain, warm, short. A friend talking, not a brand.
// Never names another dating app. No exclamation marks in buttons.

export const copy = {
  wordmark: 'crux',
  tagline: 'VOUCHED FOR. NOT SWIPED.',
  prototypeLabel: 'Prototype. Demo data. Nothing you type leaves your phone.',

  welcome: {
    single: "I'm single",
    friend: 'Set up a friend',
    what: 'What is Crux?',
    soundOn: 'Play sound',
    soundOff: 'Mute',
    cards: [
      { title: 'Every intro comes with a reference.', body: 'A friend vouches for every person you meet. You see who vouched and what they said.' },
      { title: 'Pre-vetted by people you trust.', body: 'Nobody gets in without a vouch. No strangers, no swiping.' },
      { title: 'Fewer intros, better ones.', body: 'Three a week. A friend already thinks you would click.' },
    ],
  },

  start: {
    title: "Let's get you started",
    note: 'Crux is 18+ only. Every member is verified and vouched for.',
    sim: 'In the real app we send a code to your phone.',
    mobile: 'Mobile number',
    dob: 'Date of birth',
    cta: 'Continue',
  },

  selfie: {
    title: 'Quick selfie check',
    body: 'We match it to your photos so everyone is who they say they are.',
    sim: 'In the real app this checks you match your photos. The selfie is never shown and is deleted after the check.',
    cta: 'Take selfie',
    done: 'Looks like you',
    next: 'Continue',
  },

  profile: {
    title: 'Show who you are',
    firstName: 'First name',
    city: 'City',
    gender: 'I am a',
    wants: 'Who do you want to meet',
    photos: 'Pick three photos',
    photosSim: 'Demo photos. In the real app you choose from your own.',
    cta: 'Next',
  },

  dealBreakers: {
    title: 'Only answer what matters to you.',
    body: 'You can only filter on things you have answered yourself.',
    skip: 'Skip',
    cta: 'Next',
  },

  more: {
    title: 'Add more about you',
    body: 'All optional. Add what you like, skip the rest.',
    open: 'Add more about you',
    cta: 'Next: get vouched',
  },

  vouches: {
    title: 'Get vouched',
    body: "Ask 2 friends who know you well. They write a line on why you're great.",
    share: 'Share your vouch link',
    shareText: "Hey! I'm trying Crux, a dating app where friends vouch for each other. Would you vouch for me? Takes a minute.",
    ask: 'Ask',
    asked: 'Asked',
    vouched: 'Vouched',
    cta: 'Review vouches',
    sim: 'In the demo, a vouch arrives a moment after you ask.',
  },

  approve: {
    title: 'Approve your vouches',
    body: 'Nothing shows on your profile until you say so.',
    approve: 'Approve',
    change: 'Ask for a change',
    decline: 'Decline',
    pin: 'Pin to profile',
    pinned: 'Pinned',
    unpin: 'Unpin',
    pinNote: 'Pin up to two. Pinned vouches show first.',
    vouchedBy: (names: string[]) => (names.length ? `Vouched by ${joinNames(names)}` : 'No vouches yet'),
    cta: 'Continue',
    waiting: 'Waiting on your friends',
    changeSent: (name: string) => `We asked ${name} to try again.`,
  },

  blurb: {
    title: 'Your friends have spoken',
    label: 'Drafted by AI from what your friends said',
    consent: 'Crux uses AI to draft this from your vouches and photos. You approve every word.',
    consentCta: 'OK, show me',
    tones: { warm: 'Warm', funny: 'Funny', straight: 'Straight' } as const,
    use: 'Use this',
    edit: 'Edit',
    own: 'Write my own',
    save: 'Save',
    sim: 'In the demo the draft comes from a template, not a live AI call.',
  },

  live: {
    title: "You're live",
    body: '2 friends vouched for you. Your first intros are ready.',
    cta: 'See my intros',
  },

  m1: {
    title: 'Vouch for a friend',
    body: "Tell their future date why they're worth meeting.",
    firstName: 'Their first name',
    how: 'How you know them',
    vouch: 'Your vouch',
    starters: ['The thing about them is', 'Call them when', 'They are the friend who', 'Nobody is better at'],
    note: 'Your first name will show on their profile. Vouching is always free and unlimited.',
    cta: 'Send the invite',
    shareText: "I just vouched for you on Crux. It's a dating app where friends set friends up. Have a look:",
  },

  m2: {
    title: (name: string) => `${name} vouched for you`,
    body: "They think you'd be great to meet. Here's what they said.",
    accept: 'Accept and join',
    notNow: 'Not now',
    note: 'Accept to join Crux. Your vouch will be waiting for your approval.',
  },

  m3: {
    title: 'People you vouched for',
    empty: "You haven't vouched for anyone yet.",
    status: { invited: 'Invited', joined: 'Joined', live: 'Live' } as const,
    cta: 'Vouch for another friend',
    note: "You'll never see who your friends are introduced to.",
  },

  m4: {
    title: 'A pairing for you',
    body: (a: string, b: string) => `We think ${a} and ${b} could work. You know both. Agree?`,
    yes: 'Yes, introduce them',
    no: 'Not these two',
    sim: 'In the real app, Crux suggests pairs from people you have vouched for.',
  },

  m5: {
    title: 'Your vouch worked',
    body: (a: string, b: string) => `${a} and ${b} went on a date. They both said it was great.`,
    cta: 'Vouch for another friend',
    done: 'Done',
  },

  intros: {
    heading: (n: number) => `${n} new intros this week`,
    sub: 'The odds are stacked in your favour.',
    notForMe: 'Not for me',
    sayHi: 'Say hi',
    empty: "That's this week's intros. More arrive Monday.",
    seeProfile: 'See full profile',
    locked: 'Your intros arrive once two friends have vouched for you.',
    lockedCta: 'Get vouched',
  },

  profileView: {
    mutual: (n: number) => (n === 1 ? '1 mutual friend' : `${n} mutual friends`),
    sayHiTo: (name: string) => `Say hi to ${name}`,
  },

  pass: {
    title: (name: string) => `Know someone who would suit ${name}?`,
    body: 'Passing on is free. They see the same card you did.',
    passOn: (name: string, gender: string) => `Pass ${pronoun(gender)} on`,
    noThanks: 'No thanks',
    shareText: (name: string) => `I just saw ${name} on Crux and thought of you. Someone vouched for ${pronoun(gender(name))}. Have a look:`,
  },

  membership: {
    title: 'Crux membership',
    price: (price: string, months: number, week: string) =>
      `${price} once. ${months} months. No monthly fee. About ${week} a week.`,
    ticks: ['Say hi to every intro', 'Pause any time you are dating someone', 'Vouching stays free for your friends'],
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
    tellNote: (via: string, gender: string) =>
      `${subject(gender)} only hears if you both agree. ${subject(gender)} never sees your chats.`,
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
    options: {
      loved: 'Loved it, seeing them again',
      nice: 'Nice, not a match',
      wrong: "Something wasn't right",
    } as const,
    cta: 'Done',
  },

  end: {
    title: "That's the prototype.",
    body: 'Two minutes of your opinion would help us a lot.',
    cta: 'Tell us what you think',
    later: 'Keep looking around',
    noSurvey: 'The survey link is not set yet.',
  },

  me: {
    title: 'Me',
    viewAs: 'How others see you',
    edit: 'Edit profile',
    card: 'Shareable card',
    cardNote: 'When this is on, someone who passes on your intro can send your card to a friend.',
    membership: 'Membership',
    free: 'Free. Your first intros are free to view.',
    paid: (price: string) => `Member. ${price} paid once.`,
    theme: 'Dark mode',
    reset: 'Reset demo',
    resetConfirm: 'Clear everything and start again?',
    survey: 'Tell us what you think',
    notSetUp: "You haven't set up a profile yet.",
    setUp: "I'm single",
  },

  tabs: { intros: 'Intros', vouch: 'Vouch', chats: 'Chats', me: 'Me' },
  chats: { title: 'Chats', empty: 'When you both say hi, the chat opens here.' },
  back: 'Back',
  cancel: 'Cancel',
  share: { copied: 'Copied. Paste it into a message.', title: 'Share' },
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
// The demo matchmakers' genders, for pronouns in copy.
const MATCHMAKER_GENDER: Record<string, string> = { Priya: 'woman', Tom: 'man', Sam: 'man', Jess: 'woman' };
export function gender(name: string) {
  return MATCHMAKER_GENDER[name] ?? 'non-binary';
}
