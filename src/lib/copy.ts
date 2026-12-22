// Every line of on-screen copy. Plain, warm, short. A friend talking, not a brand.
// Never names another dating app. No exclamation marks in buttons.
//
// The name on screen changed from Crux to Nudge on 2 December 2026, by the founders' decision.
// Nudge is a working title. Code names such as onCrux keep the old word.
//
// Wording rule (30 November 2026, from the founders): the word "vouch" is not used on
// screen. A friend "introduces" you, and what they write is their "line" about you.

export const copy = {
  wordmark: 'nudge',
  // One line that says what this is for. "Friends introduce friends" could have meant business.
  tagline: 'FIND LOVE THROUGH YOUR FRIENDS.',
  // True as written: there is no server, and share links keep their details after the "#",
  // which a browser never sends. What a tester shares is sent by their own messaging app.
  prototypeLabel: 'Prototype. Demo data. Nudge stores nothing you type.',
  feedbackBanner: 'Give feedback any time. It takes two minutes',

  // The first screen. It has to say how this works before it asks for anything, in words
  // someone who has never used a dating app would use. Each button says who you are, then
  // what tapping it gets you.
  welcome: {
    single: "I'm single",
    // The asterisk ties this button to the price line under both buttons.
    singleSub: 'Ask my friends to set me up*',
    friend: 'I have a single friend',
    friendSub: 'Set them up with someone I know',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
  },

  // Said the same way wherever money comes up.
  offer: {
    // Two lines on purpose, so no word is left alone on a third.
    // Under both buttons. The asterisk links it to "I'm single".
    line: (price: string) => `*Your first introduction is free.\nThen ${price} once, the launch price. No subscription.`,
    refund: (price: string) => `If nobody says yes back, you get your ${price} back. You need to have asked two friends.`,
  },

  // One screen after "I'm single". It leads with what Nudge does for you, then answers the
  // worries in small print below. Reassurance first would raise the worries before the
  // person even knows what this is.
  hook: {
    // From the 22 December 2026 team review: this page must say what Nudge is and what problem
    // it solves before it says how it works. Problem in the title, what it is in one line, then
    // three short "no more" points. The how lives behind "See an example".
    title: 'Tired of swiping? Let your friends set you up.',
    body: 'Nudge is a dating app where your friends do the introducing. You only meet people a friend knows and thinks you would like.',
    points: ['No swiping through strangers.', 'Nobody can look you up.', 'A no stays private.'],
    smallTitle: 'Good to know',
    small: [
      { title: 'Your first introduction is free.', body: 'Then $49 once to meet your match, guaranteed. No subscription.' },
    ],
    cta: 'Get started',
    signIn: 'Already on Nudge? Sign in',
    tip: "Tip: ask a friend in person first. You'll send them a link after.",
    example: 'See how it works',
  },

  // The same screen for someone setting up a friend.
  friendIntro: {
    title: 'Set up a friend in two minutes.',
    body: "Write one line about why they're great, then invite someone you know who'd suit them. That's it.",
    smallTitle: 'Good to know',
    small: [
      { title: 'Check with them first.', body: 'Make sure your friend would like to be set up before you start.' },
      { title: 'Your friend sees it first.', body: 'Your line goes nowhere until they read it and keep it.' },
      { title: 'Everyone is asked first.', body: 'Your friend only meets the people who say yes.' },
      { title: 'Free for you. Always.', body: 'Only the person looking for someone pays.' },
    ],
    cta: 'Get started',
    signIn: 'Already on Nudge? Sign in',
  },

  // A made-up introduction, shown on the Intros tab before anyone has introduced the tester. Never
  // a real member: the service is curated, so nobody is on show before they are introduced.
  example: {
    tag: 'Example',
    name: 'Alex, 31',
    line: 'Kind, sharp, terrible at mini golf. The friend everyone calls first.',
    by: 'Introduced by Priya',
    how: 'Uni friends, 8 years',
  },

  // Live app: signing in.
  phone: {
    title: 'Your mobile number',
    // Said at the moment of asking: why a number is needed, in one line.
    body: 'So your friends know it is really you, and to keep fake profiles out. It is how you sign in, and nobody else sees it.',
    signInTitle: 'Sign in',
    signInBody: 'Enter the mobile number you joined with.',
    number: 'Mobile number',
    country: 'Country',
    search: 'Search countries',
    send: 'Text me a code',
    codeTitle: 'Enter the code',
    codeBody: (phone: string) => `We sent six digits to ${phone}.`,
    code: 'Six-digit code',
    verify: 'Continue',
    resend: 'Send a new code',
    notValid: 'That number does not look right for the country chosen.',
    agreeSingle: 'I agree to the terms and privacy policy. Nudge may use what I have told it, including who I would like to meet, to introduce me to people.',
    agreeFriend: 'I agree to the terms and privacy policy.',
    tester: 'Tester code',
    testerHint: 'Nudge is in closed testing, so texts are switched off. Type the tester code the team gave you, then tap the button again.',
    codeShown: 'Texts are switched off during testing, so your code is filled in for you.',
  },


  about: {
    title: "Let's get you set up",
    firstName: 'First name',
    firstNameHint: 'The name your friends use, like Jono.',
    iAm: "I'm a",
    wants: "I'd like to meet",
    cta: 'Next',
    incomplete: 'Fill in all three to continue.',
  },

  // "See an example": one introduction from start to finish, with made-up people.
  how: {
    title: 'How an introduction works',
    steps: [
      { title: 'You ask Priya.', body: 'In person first, then you send her a private link.' },
      { title: 'Priya writes a line about you.', body: 'You read it first and decide whether to keep it.' },
      { title: 'Priya thinks of Alex.', body: 'Alex makes a profile and sees you first. If Alex says yes, Alex shows up in your introductions.' },
      { title: 'You say yes too.', body: 'A chat opens. If either of you says no, nobody is told.' },
    ],
    card: 'This is what an introduction looks like:',
    free: 'Your first introduction is free: you see who it is, decide, and chat if you both say yes.',
    cta: 'Got it',
  },

  // Live app: an age range, not a date of birth.
  age: {
    title: 'Your age',
    body: 'Your range shows on your profile. Nudge is for people aged 18 and over.',
    cta: 'Next',
  },


  friends: {
    title: 'Ask your friends',
    // No number on purpose. The more friends asked, the more introductions, so nothing here says "two".
    body: "Tap everyone you'd trust to set you up. Each one writes a line about you and introduces you to people they know. More friends, more introductions.",
    selectAll: 'Select all',
    clearAll: 'Clear',
    picked: (n: number) => (n === 0 ? 'Nobody picked yet' : n === 1 ? '1 friend picked' : `${n} friends picked`),
    privacy: 'Friends only see what they wrote. They never see who you meet or what you decide.',
    messageLabel: 'Your message',
    messageNote: 'Each friend gets this with their own name on it.',
    editMessage: 'Edit',
    doneEditing: 'Done',
    greeting: (name: string) => `Hey ${name}!`,
    // A little flattery on purpose: the friend is being asked because they know good people.
    messageBody: "I'm on Nudge, a dating app where friends introduce friends. You know great people, so I'm asking you first. Would you write a line about me, and introduce me to anyone you think I'd click with? If nobody comes to mind, pass this on to a friend who might. Takes two minutes.",
    sendAll: (n: number) => (n === 1 ? 'Ask 1 friend' : `Ask ${n} friends`),
    pickMore: () => 'Pick a few more',
    permTitle: '“Nudge” would like to access your contacts',
    permBody: "It's the quickest way to pick who to ask. We show you who's already on Nudge, and we never message anyone without you.",
    permSim: "Prototype: nothing is read from your phone. You'll see made-up contacts.",
    permAllow: 'Allow',
    permDeny: "Don't allow",
    onCrux: 'Already on Nudge',
    contacts: 'Your contacts',
    search: 'Search contacts',
    onCruxTag: 'On Nudge',
    liveTitle: 'When Nudge is live',
    live: ['Your own contacts appear here, after you allow it once.', 'Friends already on Nudge are listed first.', 'Each friend gets your message as a text from you.', 'We never message anyone without you.'],
    contactsSim: 'These contacts are made up for the prototype.',
    noContacts: "No problem. Send your link to friends yourself, or allow contacts to pick from a list.",
    showContacts: 'Use demo contacts',
    ask: 'Ask',
    asked: 'Asked',
    replied: 'Replied',
    draftLabel: (name: string) => `Your message to ${name}`,
    message: (name: string) => `Hey ${name}! I'm on Nudge, a dating app where friends introduce friends. Would you write a line about me, and introduce me to anyone you think I'd click with? Takes two minutes.`,
    send: (name: string) => `Send to ${name}`,
    sendSim: 'Prototype: nothing is really sent.',
    share: 'Or send your link to a real friend',
    shareNote: 'Send it any way you like: text, WhatsApp, Messenger.',
    shareText: "Hey! I'm on Nudge, a dating app where friends introduce friends. You know great people, so I'm asking you first. Would you write a line about me, and introduce me to anyone you think I'd click with? If nobody comes to mind, pass this on to a friend who might. Takes two minutes.",
    waitTitle: 'Asked. Now act casual.',
    waitBody: 'In the real app each friend gets your message, and we tell you when they reply. This is a prototype, so nobody got it.',
    skip: 'Skip ahead to their replies',
    needTwo: 'Pick your friends',
    introducedBy: (names: string[]) => (names.length ? `Introduced by ${joinNames(names)}` : ''),
  },

  // Live app: the links a single has sent to friends.
  asks: {
    title: 'Ask a friend',
    body: 'They write a line about you and introduce you to someone they know.',
    tip: 'Ask them out loud first. “Can I send you a link?” is enough. Their name stays on your phone.',
    seeMessage: 'See or change the message',
    friendName: "Your friend's first name",
    them: 'there',
    send: (name: string) => `Send ${name} their link`,
    sendNoName: 'Send their link',
    copied: (name: string) => `Copied. Paste it into a message to ${name}.`,
    askSecond: 'Ask one more while you wait. Two friends means more introductions.',
    waitNote: 'Friends usually need a day or two.',
    later: "I'll do this later",
    read: (n: number) => (n === 1 ? 'Read what 1 friend wrote' : `Read what ${n} friends wrote`),
    seeLines: 'See what your friends wrote',
    listTitle: () => 'Asked so far',
    item: (n: number) => `Friend ${n}`,
    // Only what Nudge can know. Sharing can be cancelled, so a new link is "ready", not "sent".
    sent: 'Link ready',
    opened: 'Opened',
    replied: 'Replied',
    expired: 'Expired',
    cancelled: 'Cancelled',
    cancel: 'Cancel',
    shareAgain: 'Share again',
    quiet: "Friends get busy. If someone hasn't opened their link, it's fine to ask someone else.",
    yourLink: (name: string) => `Your message to ${name}`,
  },

  replies: {
    empty: 'Nothing yet. Friends take a day or two. We keep checking.',
    title: 'Your friends came through',
    body: "Here's what each one wrote about you. Nothing shows on your profile until you keep it.",
    label: (name: string) => `What ${name} wrote about you`,
    keep: 'Keep',
    hide: 'Hide',
    kept: 'On your profile',
    hidden: 'Hidden',
    intros: (n: number) => (n === 1 ? 'Also introduced you to 1 person' : `Also introduced you to ${n} people`),
    introsPending: 'Has people in mind for you',
    passedOn: (name: string) => `${name} passed your request to a friend who knows more single people. You'll see the name of anyone they introduce.`,
    cta: 'Continue',
    needTwo: 'Keep at least two to continue',
    sim: 'Demo replies. In the real app these arrive as your friends write them.',
  },

  blurb: {
    title: "Here's how we'd introduce you",
    label: 'Drafted by AI from what your friends said',
    consent: 'Nudge uses AI to draft this from what your friends said. You approve every word.',
    tones: { warm: 'Warm', funny: 'Funny', straight: 'Straight' } as const,
    use: 'Use this',
    another: 'Try another',
    edit: 'Edit',
    save: 'Save',
    editTitle: 'Edit your introduction',
    sim: 'In the demo the draft comes from a template, not a live AI call.',
  },

  profile: {
    title: 'Edit profile',
    firstName: 'First name',
    city: 'City',
    gender: "I'm a",
    wants: "I'd like to meet",
    photos: 'Photos',
    addPhoto: 'Add a photo',
    photoWaiting: 'Being checked',
    removePhoto: 'Remove',
    photosNote: 'Up to 12. A person checks each photo before anyone else sees it.',
    photosSim: 'Demo photos. In the real app you add up to 12 of your own photos and short videos.',
    cta: 'Save',
    dealBreakers: 'Deal-breakers',
    more: 'More about you',
  },

  dealBreakers: {
    // About the other person. No rule tying it to what the tester has said about themself.
    title: 'Your deal-breakers',
    body: "This is about them, not you. Tap every answer you're happy with. Leave a row empty if you don't mind.",
    any: "Don't mind",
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
    titleFor: (name: string) => `${name} asked you for an introduction`,
    titleAbout: (name: string) => `Introduce ${name}`,
    whoTitle: 'Who are you introducing?',
    whoBody: 'Pick your single friend. You tell us a little about them next.',
    whoSearch: 'Your contacts',
    whoPick: (name: string) => `Introduce ${name}`,
    whoOther: "They're not in my contacts",
    whoSim: 'Made-up contacts for the demo. In the real app these are your own.',
    // The friend's whole job in one line. A tester asked whether friends "post" about someone
    // and then browse for matches. They do neither.
    job: 'You write a line about your friend, then pick people you already know. You never look through strangers.',
    body: "Tell their future date why they're worth meeting.",
    bodyFor: (name: string, g?: string) => `Two things: a line about ${name}, then anyone you think ${pro(g).subj}'d click with.`,
    // Passed on: this friend does not know the single, so they only pick.
    titleVia: (via: string, name: string) => `${via} thinks you might know someone for ${name}`,
    bodyVia: (via: string, name: string, g?: string) => `${name} is a friend of ${via}'s. You don't need to know ${pro(g).obj}. Just pick anyone you think ${pro(g).subj}'d click with.`,
    lineVia: (via: string, name: string) => `What ${via} wrote about ${name}`,
    passTitle: 'Nobody comes to mind?',
    passBody: (name: string, g?: string) => `Pass it on to a friend who knows more single people. ${name} still gets an introduction with a name ${pro(g).subj} can trust.`,
    passCta: 'Pass it on',
    passed: 'Passed on',
    passText: (name: string, g: string | undefined, line: string) => `Hey! My friend ${name} is single and on Nudge, a dating app where friends introduce friends. I couldn't think of anyone for ${pro(g).obj}, but you might. Here's what I wrote about ${pro(g).obj}: "${line}" It takes two minutes:`,
    // Why these two. One tap, so the introduction is about the pair and not a line sent to everyone.
    whyLabel: (pick: string, name: string) => `Why ${pick} and ${name}? Tap one.`,
    whys: [
      { label: 'Same sense of humour', sentence: 'You two have the same sense of humour.' },
      { label: 'Same values', sentence: 'You two care about the same things.' },
      { label: 'Same pace of life', sentence: 'You two live at the same pace.' },
      { label: 'Just a hunch', sentence: 'Call it a hunch.' },
    ],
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
    toSingle: (name: string, line: string) => `Hey ${name}! I've introduced you on Nudge, a dating app where friends introduce friends. Here's what I said about you: "${line}" It only goes on your profile if you OK it. Have a look:`,
    toPickLabel: (pick: string, name: string) => `To ${pick}, about ${name}`,
    toPick: (pick: string, name: string, g: string | undefined, line: string, why?: string) => `Hey ${pick}! I think you and my friend ${name} would be great together. ${why ? `${why} ` : ''}Here's what I wrote about ${pro(g).obj}: "${line}" Have a look at ${pro(g).obj} on Nudge. It's free and takes a minute:`,
    toPickVia: (pick: string, name: string, via: string, g: string | undefined, line: string, why?: string) => `Hey ${pick}! My friend ${via} has a friend, ${name}, who I think you'd be great with. ${why ? `${why} ` : ''}Here's what ${via} wrote about ${pro(g).obj}: "${line}" Have a look at ${pro(g).obj} on Nudge. It's free and takes a minute:`,
    send: 'Send',
    sent: 'Sent',
    linkNote: 'Plus a link that opens Nudge.',
    finish: 'Done',
    doneTitle: 'Done. Cupid owes you one.',
    doneSteps: (name: string, g: string | undefined, n: number) => [
      `${name} sees your line and decides whether to keep it.`,
      n > 0 ? `Your ${n === 1 ? 'pick makes' : `${n} picks each make`} a free profile before seeing ${name}. ${name} only meets the ones who say they're interested.` : `You can introduce ${name} to people any time from the Friends tab.`,
      "If two of them hit it off, you'll hear about it. Only if they both agree.",
    ],
    doneStepsVia: (name: string, via: string, n: number) => [
      n > 0 ? `Your ${n === 1 ? 'pick makes' : `${n} picks each make`} a free profile before seeing ${name}. ${name} only meets the ones who say they're interested.` : 'Nobody this time. Thanks for looking.',
      `${name} sees that the introduction came through you and ${via}, so there is always a name to trust.`,
      "If two of them hit it off, you'll hear about it. Only if they both agree.",
    ],
    doneCta: "See friends I've introduced",
  },

  // Live app: what people see when they arrive by a link.
  links: {
    endedTitle: 'This link has ended.',
    endedBody: 'Each link works once and lasts 14 days. Ask your friend to send a new one.',
    endedCta: 'Go to Nudge',
    continue: 'Continue',
    yourFriend: 'your friend',
    job: 'You write one line, then invite people you already know. You never look through strangers.',
    seeTitle: 'What each person sees',
    see: (name: string) => [
      `${name === 'your friend' ? 'Your friend sees' : `${name} sees`} your first name and your line, and decides whether to keep it.`,
      `Anyone you invite sees only that you thought of them. They see ${name === 'your friend' ? 'your friend' : name} after they make their own profile.`,
      'If anyone says no, Nudge tells nobody. Not you, and not them.',
    ],
    starters: (name: string) => (name ? [`The thing about ${name} is`, `Call ${name} when`, `${name} is the friend who`, 'Nobody is better at'] : ['The thing about them is', 'Call them when', "They're the friend who", 'Nobody is better at']),
    friendSteps: (name: string) => [`Write one line about ${name}. It takes a minute.`, `${name === 'your friend' ? 'They read' : `${name} reads`} it first and decides whether to keep it.`, 'Invite anyone you think they should meet. Each one is asked first.'],
    signInWhy: "You'll sign in with your mobile number, so your friend knows the line is really from you. It's free for you. Always.",
    how: (name: string) => `How you know ${name}`,
    lineNote: (name: string) => `Your first name shows next to it. ${name === 'your friend' ? 'They decide' : `${name} decides`} whether it goes on the profile.`,
    saveLine: 'Next',
    sendTitle: 'Send it to your friend',
    sendBody: "They get a link from you. Your line stays hidden until they've read it and kept it.",
    sendToFriend: 'Share invitation',
    copyLink: 'Copy link',
    copied: 'Copied',
    yourMessage: 'What you are sharing',
    checkFirst: "Check your friend would like to be set up before you write anything.",
    previewShow: 'See what they will get',
    previewHide: 'Hide preview',
    previewTitle: 'What they will get',
    previewSteps: (name: string) => [
      'Your message and a private link.',
      `The link says you think they'd be great with someone. It doesn't say who.`,
      `They make a profile first. Then they see ${name === 'your friend' ? 'your friend' : name} and decide, privately.`,
    ],
    toSingle: (line: string) => `Hey! I've introduced you on Nudge, a dating app where friends introduce friends. Here's what I said about you: "${line}" It only goes on your profile if you OK it. Have a look:`,
    picksBody: (name: string) => `Think of single people you know who'd click with ${name}. Each gets a private link from you. They're asked first, and ${name === 'your friend' ? 'your friend' : name} only meets the ones who say yes.`,
    whyLabel: 'Why these two? Tap one, then invite.',
    inviteOne: 'Share an invitation',
    inviteAnother: 'Share another invitation',
    invitedCount: (n: number) => (n === 1 ? '1 person invited' : `${n} people invited`),
    toPick: (name: string, why?: string) => `Hey! I think you and my friend${name ? ` ${name}` : ''} would be great together. ${why ? `${why} ` : ''}I've put you forward on Nudge, a dating app where friends introduce friends. It's free to look:`,
    doneSteps: (name: string, n: number) => [
      `${name === 'your friend' ? 'Your friend sees' : `${name} sees`} your line and decides whether to keep it.`,
      n > 0 ? `${n === 1 ? 'The person you invited is' : `The ${n} people you invited are`} asked first. Nobody is told who said no.` : 'You can invite people any time from the Friends tab.',
      "If two of them hit it off, you'll hear about it. Only if they both agree.",
    ],
    passTitle: (from: string) => `${from || 'A friend'} thinks you might know someone`,
    passJob: 'You write nothing. You just invite people you already know.',
    passSteps: (from: string) => [`${from || 'Your friend'} has a single friend and couldn't think of anyone for them.`, 'You might. Invite any single people you know who could click.', 'Each one is asked first. Nobody is told who said no.'],
    passBody: (name: string) => `Pass this to a friend who knows more single people. ${name === 'your friend' ? 'Your friend' : name} still gets an introduction with a name they can trust.`,
    passText: (name: string) => `Hey! My friend${name ? ` ${name}` : ''} is single and on Nudge, a dating app where friends introduce friends. I couldn't think of anyone, but you might. It takes two minutes and costs you nothing:`,
    meetBody: "Make a profile to see who. It's free, and it takes a minute.",
    meetSteps: ['You see them first. They only see you if you say yes.', 'If you pass, nobody is told.', "This one's on us."],
  },

  // What the introduced single sees when a friend's invite arrives.
  m2: {
    title: (from: string) => `${from} introduced you on Nudge`,
    body: (from: string) => `Here's what ${from} said about you.`,
    label: (from: string) => `What ${from} wrote about you`,
    accept: 'Accept and join',
    notNow: 'Not now',
    note: (from: string) => `Accept to join Nudge. Nobody sees what ${from} wrote until you OK it.`,
  },

  // What a pick sees: someone their friend thinks they would be great with. They make
  // their own profile first, so both people are in control of how they are shown.
  meet: {
    title: (from: string) => `${from} thinks you'd be great with someone`,
    lineLabel: (from: string, name: string) => `What ${from} wrote about ${name}`,
    why: (from: string) => `Why ${from} thought of you`,
    locked: (name: string) => `Make your profile to see ${name}`,
    teaser: (name: string, g?: string) => `It's free and takes a minute. ${name} only sees you if you say you're interested, and ${pro(g).subj} made ${pro(g).poss} profile the same way.`,
    cta: 'Create my profile',
    profileTitle: 'First, you',
    profileBody: (name: string) => `Everyone on Nudge makes a profile, so you choose how you're shown and ${name} is looking at a real person too. It's always free.`,
    profileSim: 'In the real app you add your photos here.',
    profileCta: (name: string) => `Show me ${name}`,
    reveal: (name: string) => `Meet ${name}`,
    photoSim: 'Demo photo. In the real app this is their own.',
    yes: "I'm interested",
    no: 'Not for me',
    yesTitle: (name: string) => `Nice. ${name} will hear you're keen.`,
    yesBody: (g?: string) => `If ${pro(g).subj} says hi too, you two can chat. This one's on us.`,
    noTitle: 'No problem.',
    noBody: (name: string) => `${name} won't be told why. Want someone who is your type? Ask your own friends. Your first introduction from them is free too.`,
    ask: 'Ask my friends',
    explore: 'Look around Nudge',
  },

  m3: {
    title: "Friends you've introduced",
    empty: "You haven't introduced anyone yet.",
    notJoined: 'Not joined yet',
    status: { invited: 'Link ready', joined: 'Joined', live: 'Live' } as const,
    picks: (n: number) => (n === 0 ? 'No picks yet' : n === 1 ? 'Introduced to 1 person' : `Introduced to ${n} people`),
    cta: 'Introduce another friend',
    first: 'Introduce a friend',
    note: "You'll never see who your friends are matched with.",
    pairingCard: 'Nudge thinks two people you know could work.',
    workedCard: 'Both of them agreed to tell you.',
  },

  m4: {
    title: 'A pairing for you',
    body: (a: string, b: string) => `We think ${a} and ${b} could work. You know both. Agree?`,
    yes: 'Yes, introduce them',
    no: 'Not these two',
    sim: 'In the real app, Nudge suggests pairs from friends you have introduced.',
  },

  m5: {
    title: 'Your introduction worked',
    body: (a: string, b: string) => `${a} and ${b} went on a date. They both said it was great.`,
    note: 'They both agreed to tell you. That is the only reason you are seeing this.',
    cta: 'Introduce another friend',
    done: 'Done',
  },

  intros: {
    heading: (n: number) => (n === 1 ? '1 introduction from your friends' : `${n} introductions from your friends`),
    sub: 'No rush. Go at your own pace.',
    freeSub: "Your first one's on us. Join to see the rest.",
    // Names the friends who have more waiting: "Tom has 2 more for you, Priya has 1."
    freeMore: (byFriend: { name: string; n: number }[]) => `${byFriend.map((f, i) => (i === 0 ? `${f.name} has ${f.n} more for you` : `${f.name} has ${f.n}`)).join(', ')}.`,
    notForMe: 'Not for me',
    sayHi: 'Say hi',
    saidHi: 'You said hi',
    lockedLine: 'A friend thinks you two should meet.',
    counter: (n: number, of: number) => `${n} of ${of}`,
    nextShort: 'Next',
    prevShort: 'Back',
    next: 'Next introduction',
    previous: 'Previous introduction',
    askMore: 'Ask more friends',
    why: (reason: string) => `Why you two: ${reason.toLowerCase()}`,
    privacy: (friend: string) => `Passing is private. ${friend} never sees what you choose.`,
    empty: "That's everyone for now. Time to nudge more friends.",
    waiting: 'Waiting on your friends',
    waitingSub: 'Your introductions appear here once a friend has written a line and introduced you to someone.',
    noneYet: 'No requests yet',
    noneYetSub: 'Ask a friend to set you up. Your introductions appear here.',
    more: 'Meet more people: ask more friends',
    seeProfile: 'See full profile',
    locked: 'Your introductions start once your friends have introduced you.',
    lockedSub: 'Until then nobody sees you, and you see nobody. Each introduction will look like this.',
    lockedCta: 'Ask your friends',
    // Before joining: the friend's line is the tease. Names and faces stay hidden, including
    // the name of the friend who introduced them, so nobody can go around Nudge to get the introduction.
    paywallHeading: (n: number) => (n === 1 ? '1 introduction is waiting for you' : `${n} introductions are waiting for you`),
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
    // The message to the friend says nothing about the person being passed on. That person
    // is asked first, sees the friend before the friend sees them, and is never told who
    // passed. Asking them at the moment of passing would reveal the "no".
    body: (name: string, g?: string) => `Invite a friend to meet ${pro(g).obj}. We ask ${name} first, and your friend only sees ${pro(g).obj} if ${pro(g).subj} says yes.`,
    passOn: 'Invite a friend',
    noThanks: 'No thanks',
    shareText: "I met someone on Nudge who isn't the one for me, but I think you two would get on. Want an introduction? It's free to look:",
    sentTitle: 'Invitation sent.',
    sentSteps: (name: string, g?: string) => [
      `Your message says nothing about ${name}.`,
      `If your friend joins, we ask ${name}. ${pro(g).Subj} sees your friend first and decides.`,
      `${name} is never told that you passed.`,
    ],
    sentCta: 'Back to introductions',
    notedTitle: 'Noted.',
    notedBody: (name: string) => `${name} won't know. Nobody is told why.`,
  },

  membership: {
    title: 'Nudge membership',
    // The proposition: one price to meet your match, guaranteed, with no time limit.
    promise: 'to meet your match. Guaranteed.',
    launch: 'Launch price',
    // The struck-through price is the price to come, not a past price, and the line says so.
    launchNote: (n: number, regular: string) => `50% off for the first ${n} members. Then ${regular}.`,
    price: () => "One payment. No monthly fee and no time limit. Your membership lasts until you've met your match.",
    ticks: ['See every introduction your friends have for you, and say hi to any of them', 'No time limit. It lasts until you meet your match', "No monthly fee to remind you you're single", 'Introducing friends stays free forever'],
    pay: (price: string) => `Pay ${price} once`,
    guaranteeLink: 'How the guarantee works',
    firstFree: 'Your first introduction is free. This unlocks everyone else your friends have for you.',
    terms: 'Terms of use',
    privacy: 'Privacy policy',
    notNow: 'Not now',
    soonTitle: 'Payment opens soon.',
    soonBody: "Nothing was charged. We'll tell you the moment you can join.",
    simTitle: 'This is a prototype.',
    simBody: 'No payment was taken.',
    simCta: 'Continue',
  },

  // The guarantee in plain words. The conditions sit next to the promise on purpose: a
  // guarantee whose conditions are hard to find is the thing regulators act on.
  guarantee: {
    title: 'The Nudge guarantee',
    lead: (price: string) => `${price} to meet your match. Guaranteed.`,
    sections: (price: string) => [
      { title: 'What we promise', body: `Pay ${price} once. We keep bringing you introductions from your friends and their friends until you meet your match. There is no time limit and nothing more to pay.` },
      { title: 'Who decides you have met your match', body: 'You do. Your membership stays open until you tell us you have met your match.' },
      { title: 'The one condition', body: 'Introductions come from your friends, so you need to ask at least two of them. We cannot introduce you to anyone until they reply.' },
      { title: 'If we do not keep our promise', body: `If nobody you are introduced to says yes back, you can ask for your ${price} back at any time. We refund it in full.` },
      { title: 'Your legal rights', body: 'This guarantee is on top of your rights under consumer law in Australia and New Zealand. It does not replace them.' },
    ],
    draft: 'Draft terms. A lawyer will check the final wording before launch.',
  },

  match: {
    title: 'You both said hi',
    body: (a: string, b: string, via: string) => `${a} and ${b}, connected through ${via}.`,
    tell: (via: string) => `Let ${via} know you matched?`,
    tellNote: (gender: string) => `${subject(gender)} only hears if you both agree. ${subject(gender)} never sees your chats.`,
    chat: 'Start chatting',
    back: 'Back to introductions',
  },

  chat: {
    via: (via: string) => `Via ${via}`,
    placeholder: 'Say something',
    photo: 'Send a photo',
    voice: 'Send a voice message',
    read: 'Read',
    delivered: 'Delivered',
    heartHint: 'Tap to heart this message',
    held: "Not delivered. It looked like something that breaks our rules. A person will check.",
    first: 'You both said hi. Say something.',
    plan: 'Plan a date',
    planSub: 'Suggest a time and place',
    sim: 'Replies are scripted in the demo. Photos and voice messages are pretend. Tap one of their messages to heart it.',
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
    afterBody: 'In the real app, Nudge checks in with you after the date.',
    afterCta: 'Skip ahead to after the date',
  },

  feedback: {
    title: (day: string) => `How was ${day}?`,
    note: 'Only Nudge sees this.',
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
    viewAs: 'View profile',
    edit: 'Edit profile',
    card: 'Open to being suggested',
    cardNote: "Someone who passes on you can suggest you to a friend of theirs. You're always asked first.",
    join: 'Join',
    cardPreview: 'This is the card their friend sees, only after you say yes.',
    membership: 'Membership',
    free: "Not a member yet. Your first introduction is on us.",
    paid: (price: string) => `Member. ${price} paid once.`,
    theme: 'Dark mode',
    signOut: 'Sign out',
    download: 'Download my information',
    downloaded: 'Copied. Paste it somewhere safe.',
    deleteAccount: 'Delete my account',
    deleteTitle: 'Delete your account?',
    deleteBody: 'Your profile, photos, chats and everything your friends wrote go straight away. This cannot be undone.',
    deleteCta: 'Delete everything',
    settings: 'Settings',
    help: 'Help and legal',
    tell: 'Tell your friends about Nudge',
    tellNote: 'Know someone who knows everyone? Send it their way.',
    // The message people send to spread the word. It has to be something they are happy to
    // put their name to: a hook first, what it is second, and that it costs them nothing.
    tellText: "You probably know someone's future partner. Nudge is a dating app where friends do the introducing. No swiping. You'd be dangerously good at it:",
    feedback: 'Send us feedback',
    feedbackTitle: 'What should we fix?',
    feedbackPlaceholder: "What's annoying? What's missing?",
    feedbackSend: 'Send',
    feedbackThanks: 'Thanks. A person reads every one.',
    feedbackSim: 'Prototype: nothing is sent from here. The pink bar opens the survey.',
    receipts: 'Read receipts',
    receiptsNote: "They see when you've read a message. Turn it off and you won't see theirs either.",
    reset: 'Reset demo',
    resetConfirm: 'Clear everything and start again?',
    survey: 'Tell us what you think',
    notSetUp: "You haven't set up a profile yet.",
    setUp: "I'm single",
  },

  // Real figures, shown after an action as a pat on the back. Each has a published source.
  // The US is named because that is where the surveys were run.
  facts: {
    asked: { text: 'About a third of couples met through friends or family. It is still the most common way.', source: 'Pew Research Center, US survey, 2019' },
    introduced: { text: 'In 1995 a third of couples met through friends. By 2017 it was one in five. You just pushed it back up.', source: 'Stanford University study of US couples, 2019' },
    burnout: { text: 'Nearly 8 in 10 people on dating apps say they feel burnt out by them. No swiping here.', source: 'Forbes Health survey, US, 2024' },
  },

  // Report or block. Plain and calm: this is the one place with no jokes.
  report: {
    open: 'Report or block',
    title: (name: string) => `Report or block ${name}`,
    body: 'Blocking ends the chat straight away. Reporting also tells the Nudge team why.',
    reasons: ['Rude or abusive', 'Made me feel unsafe', 'Unwanted photo or message', 'Not who they say they are', 'Something else'],
    reportCta: 'Report and block',
    blockCta: 'Just block',
    reportedTitle: 'Reported and blocked.',
    reportedBody: (name: string) => `${name} can't contact you again. A person at Nudge reads every report.`,
    blockedTitle: 'Blocked.',
    blockedBody: (name: string) => `${name} can't contact you again.`,
    friendNote: (via: string) => `${via} isn't told.`,
    done: 'Done',
    sim: 'Prototype: nothing is sent to anyone.',
  },

  zoom: {
    open: (name: string, n: number) => `Open ${name}'s photo ${n} full screen`,
    tag: 'Tap to zoom',
    in: 'Zoom in',
    out: 'Zoom out',
    close: 'Close photo',
    hintIn: 'Tap the photo to zoom in.',
    hintOut: 'Drag to look around. Tap to zoom out.',
  },

  tabs: { intros: 'Intros', friends: 'Friends', chats: 'Chats', me: 'Profile' },
  chats: { title: 'Chats', empty: 'Quiet in here. It takes two to say hi.' },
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
