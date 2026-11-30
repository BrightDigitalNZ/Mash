// Every line of on-screen copy. Plain, warm, short. A friend talking, not a brand.
// Never names another dating app. No exclamation marks in buttons.
//
// Wording rule (30 November 2026, from the founders): the word "vouch" is not used on
// screen. A friend "introduces" you, and what they write is their "line" about you.

export const copy = {
  wordmark: 'crux',
  tagline: 'INTRODUCED. NOT SWIPED.',
  oneLine: 'the dating app where your friends introduce you',
  prototypeLabel: 'Prototype. Demo data. Nothing you type leaves your phone.',

  welcome: {
    single: "I'm single",
    friend: 'Introduce a friend',
    what: 'How it works',
    soundOn: 'Play sound',
    soundOff: 'Mute',
  },

  // The hook. Benefits, not rules. This screen has to earn the next tap.
  hook: {
    title: 'Your friends know someone great.',
    sub: "They've just never thought to introduce you. Crux gives them the nudge.",
    points: [
      { title: 'No endless swiping.', body: 'Only people a friend has put their name to.' },
      { title: 'Harder to ghost a friend of a friend.', body: "Everyone's connected, so everyone behaves." },
      { title: "No monthly fee to remind you you're single.", body: 'Pay once. Go at your own pace.' },
    ],
    cta: 'Show me how it works',
  },

  // How it works, with one made-up example. Never a real member: Crux is curated, so
  // nobody is on show before they are introduced.
  example: {
    title: "Here's how it works",
    steps: [
      { title: 'Ask your friends.', body: "They write a line about you, and introduce you to people they think you'd click with." },
      { title: 'Meet their picks.', body: 'Each pick is asked first, so every intro is someone who wants to meet you. Your first one is free.' },
      { title: 'Say hi.', body: 'If they say hi too, you chat and plan a date. As many or as few as you like.' },
    ],
    tag: 'Example',
    name: 'Alex, 31',
    line: 'Kind, sharp, terrible at mini golf. The friend everyone calls first.',
    by: 'Introduced by Priya',
    how: 'Uni friends, 8 years',
    cta: 'Get started',
  },

  about: {
    title: 'First, the basics',
    firstName: 'Your first name',
    iAm: "I'm a",
    wants: "I'd like to meet",
    cta: 'Next',
    verifyTitle: 'Two quick checks in the real app',
    verify: [
      'We text a code to your mobile, so every member is a real person. Crux is 18+ only.',
      'You take one selfie, so we can confirm your profile photos are really you. Nobody ever sees it, and it is deleted straight after the check.',
    ],
    verifySim: 'Skipped in this prototype.',
  },

  friends: {
    title: 'Ask your friends',
    body: "Each one writes a line about you and introduces you to people they think you'd click with. Ask as many as you like. Two gets you started.",
    permTitle: 'Allow Crux to see your contacts?',
    permBody: "It's the quickest way to pick who to ask. We show you who's already on Crux, and we never message anyone without you.",
    permSim: "Prototype: nothing is read from your phone. You'll see made-up contacts.",
    permAllow: 'Allow',
    permDeny: 'Not now',
    onCrux: 'Already on Crux',
    contacts: 'Your contacts',
    contactsSim: 'Made-up contacts for the demo. In the real app these come from your address book.',
    noContacts: "No problem. Send your link to friends yourself, or allow contacts to pick from a list.",
    showContacts: 'Use demo contacts',
    ask: 'Ask',
    asked: 'Asked',
    replied: 'Replied',
    draftLabel: (name: string) => `Your message to ${name}`,
    message: (name: string) => `Hey ${name}! I'm on Crux, a dating app where friends introduce friends. Would you write a line about me, and introduce me to anyone you think I'd click with? Takes two minutes.`,
    send: (name: string) => `Send to ${name}`,
    sendSim: 'Prototype: nothing is really sent.',
    share: 'Or send your link to a real friend',
    shareText: "Hey! I'm on Crux, a dating app where friends introduce friends. Would you write a line about me, and introduce me to anyone you think I'd click with? Takes two minutes.",
    waitTitle: 'Asked. Now you wait.',
    waitBody: 'In the real app each friend gets your message, and we tell you when they reply. This is a prototype, so nobody got it.',
    skip: 'Skip ahead to their replies',
    needTwo: 'Ask at least two friends',
    introducedBy: (names: string[]) => (names.length ? `Introduced by ${joinNames(names)}` : ''),
  },

  replies: {
    title: 'Your friends came through',
    body: "Here's what each one wrote. Nothing shows on your profile until you keep it.",
    keep: 'Keep',
    hide: 'Hide',
    kept: 'On your profile',
    hidden: 'Hidden',
    intros: (n: number) => (n === 1 ? 'Also introduced you to 1 person' : `Also introduced you to ${n} people`),
    introsPending: 'Has people in mind for you',
    cta: 'Continue',
    needTwo: 'Keep at least two to continue',
    sim: 'Demo replies. In the real app these arrive as your friends write them.',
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
    titleFor: (name: string) => `${name} asked you for an intro`,
    body: "Tell their future date why they're worth meeting.",
    bodyFor: (name: string) => `Two things: a line about ${name}, then anyone you think they'd click with.`,
    firstName: 'Their first name',
    how: 'How you know them',
    line: 'Your line about them',
    lineFor: (name: string) => `Your line about ${name}`,
    starters: ['The thing about them is', 'Call them when', 'They are the friend who', 'Nobody is better at'],
    note: 'Your first name will show on their profile. Introducing friends stays free forever.',
    next: 'Next: who should they meet?',
    picksTitle: (name: string) => `Who should ${name} meet?`,
    picksBody: (name: string) => `Pick any single friends you think ${name} would click with. We ask each of them first, and ${name} only meets the ones who say yes. It costs them nothing to look.`,
    picksSim: 'Made-up contacts for the demo. In the real app these come from your address book.',
    cta: 'Send the invite',
    ctaFor: 'Send',
    skipPicks: 'Skip for now',
    shareText: (line: string) => `I just introduced you on Crux, a dating app where friends introduce friends. Here's what I wrote: "${line}" Have a look:`,
    doneTitle: 'Done. Nice one.',
    doneSteps: (name: string, n: number) => [
      `${name} sees your line and decides whether to keep it.`,
      n > 0 ? `Your ${n === 1 ? 'pick gets' : `${n} picks get`} a heads-up that you have someone in mind. ${name} is only shown to the ones who say they're interested.` : `You can introduce ${name} to people any time from the Friends tab.`,
      "If two of them hit it off, you'll hear about it. Only if they both agree.",
    ],
    doneCta: "See friends I've introduced",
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
    picks: (n: number) => (n === 0 ? 'No picks yet' : n === 1 ? 'Introduced to 1 person' : `Introduced to ${n} people`),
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
    heading: (n: number) => (n === 1 ? '1 intro from your friends' : `${n} intros from your friends`),
    sub: 'No rush. Go at your own pace.',
    freeSub: 'Your first one is on us. Join to see the rest.',
    freeMore: (n: number) => (n === 1 ? 'Your friends have 1 more for you.' : `Your friends have ${n} more for you.`),
    notForMe: 'Not for me',
    sayHi: 'Say hi',
    empty: "That's everyone for now.",
    more: 'Meet more people: ask more friends',
    seeProfile: 'See full profile',
    locked: 'Your intros start once two friends have introduced you.',
    lockedSub: 'Until then nobody sees you, and you see nobody. Each intro will look like this.',
    lockedCta: 'Ask your friends',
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
    ticks: ['See every intro your friends have for you, and say hi to any of them', "No monthly fee to remind you you're single", 'Go at your own pace. Take a break, come back', 'Introducing friends stays free forever'],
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
    free: 'Not a member yet. Your first intro is free. Join to see the rest.',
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
const FRIEND_GENDER: Record<string, string> = { Priya: 'woman', Tom: 'man', Sam: 'man', Jess: 'woman', Ava: 'woman', Lucia: 'woman', Aroha: 'woman', Ben: 'man', Chloe: 'woman', Dev: 'man' };
export function gender(name: string) {
  return FRIEND_GENDER[name] ?? 'non-binary';
}
