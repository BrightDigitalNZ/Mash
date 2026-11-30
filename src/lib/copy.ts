// Every line of on-screen copy. Plain, warm, short. A friend talking, not a brand.
// Never names another dating app. No exclamation marks in buttons.
//
// Wording rule (30 November 2026, from the founders): the word "vouch" is not used on
// screen. A friend "introduces" you, and what they write is their "line" about you.

export const copy = {
  wordmark: 'crux',
  tagline: 'INTRODUCED. NOT SWIPED.',
  prototypeLabel: 'Prototype. Demo data. Nothing you type leaves your phone.',
  feedbackBanner: 'Give feedback any time. It takes two minutes',

  welcome: {
    // The elevator pitch. It has to make sense to a single person and to a friend alike.
    pitch: 'The right person is one friend away.',
    // Two lines on purpose, so the last word never sits alone on a narrow phone.
    proof: 'No swiping. No strangers.\nNobody can browse you.',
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
    incomplete: 'Fill in all three to continue.',
  },

  friends: {
    title: 'Ask your friends',
    body: "Each one writes a line about you and introduces you to people they think you'd click with. Ask as many as you like. Two gets you started.",
    permTitle: '“Crux” would like to access your contacts',
    permBody: "It's the quickest way to pick who to ask. We show you who's already on Crux, and we never message anyone without you.",
    permSim: "Prototype: nothing is read from your phone. You'll see made-up contacts.",
    permAllow: 'Allow',
    permDeny: "Don't allow",
    onCrux: 'Already on Crux',
    contacts: 'Your contacts',
    search: 'Search contacts',
    onCruxTag: 'On Crux',
    liveTitle: 'When Crux is live',
    live: ['Your own contacts appear here, after you allow it once.', 'Friends already on Crux are listed first.', 'Each friend gets your message as a text from you.', 'We never message anyone without you.'],
    contactsSim: 'These contacts are made up for the prototype.',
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
    body: "Here's what each one wrote about you. Nothing shows on your profile until you keep it.",
    label: (name: string) => `What ${name} wrote about you`,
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

  // The friend's side. Copy is written for the person being introduced: "him" or "her"
  // when we know, "them" only for someone non-binary or when we do not know yet.
  m1: {
    title: 'Introduce a friend',
    titleFor: (name: string) => `${name} asked you for an intro`,
    body: "Tell their future date why they're worth meeting.",
    bodyFor: (name: string, g?: string) => `Two things: a line about ${name}, then anyone you think ${pro(g).subj}'d click with.`,
    yourName: 'Your first name',
    firstName: 'Their first name',
    isA: (name: string) => `${name || 'Your friend'} is a`,
    wants: (name: string) => `${name || 'Your friend'} wants to meet`,
    how: (g?: string) => `How you know ${pro(g).obj}`,
    line: (name: string) => `Your line about ${name || 'them'}`,
    starters: (g?: string) => [`The thing about ${pro(g).obj} is`, `Call ${pro(g).obj} when`, `${pro(g).Is} the friend who`, 'Nobody is better at'],
    note: (g?: string) => `Your first name will show on ${pro(g).poss} profile. Introducing friends stays free forever.`,
    next: (g?: string) => `Next: who should ${pro(g).subj} meet?`,
    picksTitle: (name: string) => `Who should ${name} meet?`,
    picksBody: (name: string, g?: string) => `Pick any single friends you think ${pro(g).subj}'d click with. Each one is asked first, and ${name} only meets the ones who say yes. It costs them nothing to look.`,
    picksFilter: (name: string, wants: string) => (wants === 'everyone' ? `${name} is open to meeting anyone, so everyone is listed.` : `Only ${wants} are listed, because that is who ${name} wants to meet.`),
    picksSim: 'Made-up contacts for the demo. In the real app these come from your address book.',
    picksNext: 'Next',
    skipPicks: 'Skip for now',
    startersHint: 'Stuck? Tap a starter, then finish the sentence.',
    incomplete: 'Fill in every box above to continue.',
    tellTitle: 'Let them know',
    tellBody: 'Each message goes from your own phone, so it arrives from you, not from an app.',
    toSingleLabel: (name: string, g?: string) => `To ${name}, so ${pro(g).subj} can OK what you wrote`,
    toSingle: (name: string, line: string) => `Hey ${name}! I've introduced you on Crux, a dating app where friends introduce friends. Here's what I said about you: "${line}" It only goes on your profile if you OK it. Have a look:`,
    toPickLabel: (pick: string, name: string) => `To ${pick}, about ${name}`,
    toPick: (pick: string, name: string, g: string | undefined, line: string) => `Hey ${pick}! I think you and my friend ${name} would be great together. Here's what I wrote about ${pro(g).obj}: "${line}" Have a look at ${pro(g).obj} on Crux. It's free and takes a minute:`,
    send: 'Send',
    sent: 'Sent',
    linkNote: 'Plus a link that opens Crux.',
    finish: 'Done',
    doneTitle: 'Done. Nice one.',
    doneSteps: (name: string, g: string | undefined, n: number) => [
      `${name} sees your line and decides whether to keep it.`,
      n > 0 ? `Your ${n === 1 ? 'pick makes' : `${n} picks each make`} a free profile before seeing ${name}. ${name} only meets the ones who say they're interested.` : `You can introduce ${name} to people any time from the Friends tab.`,
      "If two of them hit it off, you'll hear about it. Only if they both agree.",
    ],
    doneCta: "See friends I've introduced",
  },

  // What the introduced single sees when a friend's invite arrives.
  m2: {
    title: (from: string) => `${from} introduced you on Crux`,
    body: (from: string) => `Here's what ${from} said about you.`,
    label: (from: string) => `What ${from} wrote about you`,
    accept: 'Accept and join',
    notNow: 'Not now',
    note: (from: string) => `Accept to join Crux. Nobody sees what ${from} wrote until you OK it.`,
  },

  // What a pick sees: someone their friend thinks they would be great with. They make
  // their own profile first, so both people are in control of how they are shown.
  meet: {
    title: (from: string) => `${from} thinks you'd be great with someone`,
    lineLabel: (from: string, name: string) => `What ${from} wrote about ${name}`,
    locked: (name: string) => `Make your profile to see ${name}`,
    teaser: (name: string, g?: string) => `It's free and takes a minute. ${name} only sees you if you say you're interested, and ${pro(g).subj} made ${pro(g).poss} profile the same way.`,
    cta: 'Create my profile',
    profileTitle: 'First, you',
    profileBody: (name: string) => `Everyone on Crux makes a profile, so you choose how you're shown and ${name} is looking at a real person too. It's always free.`,
    profileSim: 'In the real app you add your photos here.',
    profileCta: (name: string) => `Show me ${name}`,
    reveal: (name: string) => `Meet ${name}`,
    photoSim: 'Demo photo. In the real app this is their own.',
    yes: "I'm interested",
    no: 'Not for me',
    yesTitle: (name: string) => `Nice. ${name} will hear you're keen.`,
    yesBody: (g?: string) => `If ${pro(g).subj} says hi too, you two can chat. This one's on us.`,
    noTitle: 'No problem.',
    noBody: (name: string) => `${name} won't be told why. Want someone who is your type? Ask your own friends. Your first intro from them is free too.`,
    ask: 'Ask my friends',
    explore: 'Look around Crux',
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
    // Names the friends who have more waiting: "Tom has 2 more for you, Priya has 1."
    freeMore: (byFriend: { name: string; n: number }[]) => `${byFriend.map((f, i) => (i === 0 ? `${f.name} has ${f.n} more for you` : `${f.name} has ${f.n}`)).join(', ')}.`,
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
    paywallPill: (friend: string) => `${friend} has someone for you`,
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
    price: (price: string) => `${price} once. No monthly fee. Yours until you've found your person.`,
    ticks: ['See every intro your friends have for you, and say hi to any of them', "No monthly fee to remind you you're single", 'Go at your own pace', 'Introducing friends stays free forever'],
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
    options: (g?: string) => ({ loved: `Loved it, seeing ${pro(g).obj} again`, nice: 'Nice, not a match', wrong: "Something wasn't right" }),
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

// Pronouns for copy about a specific person. "They" only when someone is non-binary or
// we do not know.
export function pro(g?: string) {
  if (g === 'woman') return { subj: 'she', obj: 'her', poss: 'her', Subj: 'She', Poss: 'Her', Is: "She's" };
  if (g === 'man') return { subj: 'he', obj: 'him', poss: 'his', Subj: 'He', Poss: 'His', Is: "He's" };
  return { subj: 'they', obj: 'them', poss: 'their', Subj: 'They', Poss: 'Their', Is: "They're" };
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
