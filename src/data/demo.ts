// Demo data. One city (Sydney). Ten singles, four matchmakers. Nothing here is a real person.

import type { Gender, Person, Vouch, WantsToMeet } from '@/types';

export const YOU_ID = 'you';

// The tester's made-up address book. In the real app this comes from the phone's contacts,
// with permission, and people already on Crux are listed first.
export const MATCHMAKERS: { id: string; firstName: string; lastName: string; gender: Gender; onCrux: boolean }[] = [
  { id: 'tom', firstName: 'Tom', lastName: 'Fraser', gender: 'man', onCrux: true },
  { id: 'priya', firstName: 'Priya', lastName: 'Nair', gender: 'woman', onCrux: true },
  { id: 'sam', firstName: 'Sam', lastName: 'Okafor', gender: 'man', onCrux: true },
  { id: 'aroha', firstName: 'Aroha', lastName: 'Tane', gender: 'woman', onCrux: false },
  { id: 'ben', firstName: 'Ben', lastName: 'Whitlock', gender: 'man', onCrux: false },
  { id: 'chloe', firstName: 'Chloe', lastName: 'Marsh', gender: 'woman', onCrux: false },
  { id: 'dev', firstName: 'Dev', lastName: 'Sharma', gender: 'man', onCrux: false },
  { id: 'ella', firstName: 'Ella', lastName: 'Brandt', gender: 'woman', onCrux: false },
  { id: 'finn', firstName: 'Finn', lastName: 'Gallagher', gender: 'man', onCrux: false },
  { id: 'grace', firstName: 'Grace', lastName: 'Liu', gender: 'woman', onCrux: false },
  { id: 'hemi', firstName: 'Hemi', lastName: 'Walker', gender: 'man', onCrux: false },
  { id: 'isla', firstName: 'Isla', lastName: 'Novak', gender: 'woman', onCrux: false },
  { id: 'jess', firstName: 'Jess', lastName: 'Carter', gender: 'woman', onCrux: false },
  { id: 'kai', firstName: 'Kai', lastName: 'Morgan', gender: 'man', onCrux: false },
  { id: 'liv', firstName: 'Liv', lastName: 'Andersen', gender: 'woman', onCrux: false },
  { id: 'mason', firstName: 'Mason', lastName: 'Reid', gender: 'man', onCrux: false },
];

// The friend's own single friends, for "who should they meet?" on the friend's side.
export const FRIEND_PICKS: { name: string; gender: Gender }[] = [
  { name: 'Leo', gender: 'man' }, { name: 'Mia', gender: 'woman' }, { name: 'Jack', gender: 'man' },
  { name: 'Ruby', gender: 'woman' }, { name: 'Dan', gender: 'man' }, { name: 'Zoe', gender: 'woman' },
  { name: 'Mateo', gender: 'man' }, { name: 'Nina', gender: 'woman' }, { name: 'Jordan', gender: 'non-binary' },
];

// Vouches for the tester's own demo profile, keyed by matchmaker id. They arrive when asked.
export const VOUCHES_FOR_YOU: Record<string, Omit<Vouch, 'id' | 'aboutPersonId' | 'status' | 'pinned'>> = {
  tom: { matchmakerFirstName: 'Tom', howTheyKnow: 'Flatmates, 3 years', line: 'Best cook I know. Terrible at karaoke.' },
  priya: { matchmakerFirstName: 'Priya', howTheyKnow: 'Uni friends, 8 years', line: 'Shows up, every time. Kind to everyone.' },
  sam: { matchmakerFirstName: 'Sam', howTheyKnow: 'Work, 2 years', line: 'Asks good questions and actually listens to the answer.' },
  jess: { matchmakerFirstName: 'Jess', howTheyKnow: 'Grew up together', line: 'Will drive two hours to help you move a couch.' },
  aroha: { matchmakerFirstName: 'Aroha', howTheyKnow: 'School friends, 15 years', line: 'Knows when to listen and when to bring wine.' },
  ben: { matchmakerFirstName: 'Ben', howTheyKnow: 'Touch rugby, 4 years', line: 'First to laugh, last to judge.' },
  chloe: { matchmakerFirstName: 'Chloe', howTheyKnow: 'Old flatmate', line: 'Left soup at my door when I was sick. Twice.' },
  dev: { matchmakerFirstName: 'Dev', howTheyKnow: 'Work, 5 years', line: 'Says the honest thing, kindly.' },
  ella: { matchmakerFirstName: 'Ella', howTheyKnow: 'Book club, 3 years', line: 'Reads the room as well as she reads novels.' },
  finn: { matchmakerFirstName: 'Finn', howTheyKnow: 'Surf mates', line: 'Up for anything, and brings the coffee.' },
  grace: { matchmakerFirstName: 'Grace', howTheyKnow: 'Neighbours, 4 years', line: 'Waters my plants and never mentions the dead ones.' },
  hemi: { matchmakerFirstName: 'Hemi', howTheyKnow: 'Cousins', line: 'Family favourite, and that is a crowded field.' },
  isla: { matchmakerFirstName: 'Isla', howTheyKnow: 'Travelled together', line: 'Calm in an airport queue. Says it all.' },
  kai: { matchmakerFirstName: 'Kai', howTheyKnow: 'Gym, 2 years', line: 'Turns up at 6am and is somehow cheerful about it.' },
  liv: { matchmakerFirstName: 'Liv', howTheyKnow: 'Uni flat', line: 'Made a terrible flat feel like home.' },
  mason: { matchmakerFirstName: 'Mason', howTheyKnow: 'Old workmate', line: 'The one colleague I kept after leaving.' },
};

export const SINGLES: Person[] = [
  {
    id: 'leo', firstName: 'Leo', age: 31, city: 'Sydney', gender: 'man', wantsToMeet: 'women',
    photos: ['leo-1'],
    blurb: "Leo cooks for a crowd most Sundays and is still trying to get a decent sourdough out of a rented oven. Surfs badly, early. Terrible at karaoke, does it anyway.",
    dealBreakers: { heightCm: 183, lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Open to it', smokes: 'No', drinks: 'Sometimes', job: 'Landscape architect' },
    extras: { interests: ['Cooking', 'Surfing', 'Live music', 'Hiking'], prompts: [{ question: 'A perfect Sunday', answer: 'Early surf, big breakfast, a long lunch that turns into dinner.' }], pets: 'A dog called Biscuit', languages: ['English', 'some Italian'], music: 'Anything with a horn section' },
    shareableCardOn: true, mutualFriends: 3,
  },
  {
    id: 'mia', firstName: 'Mia', age: 31, city: 'Sydney', gender: 'woman', wantsToMeet: 'men',
    photos: ['mia-1'],
    blurb: "Mia is an architect who draws on napkins and means it. Sharp, kind, the one her friends ring first. Competitive at mini golf, which is a problem because she is terrible at it.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Yes', smokes: 'No', drinks: 'Sometimes', job: 'Architect' },
    extras: { interests: ['Architecture', 'Surfing', 'Ceramics', 'Op shops'], prompts: [{ question: "I'm weirdly good at", answer: 'Guessing the year a building was built.' }, { question: 'Call me when', answer: 'You need someone to finish the crossword.' }], education: 'UNSW', languages: ['English', 'Mandarin'], starSign: 'Virgo' },
    shareableCardOn: true, mutualFriends: 3,
  },
  {
    id: 'dan', firstName: 'Dan', age: 34, city: 'Sydney', gender: 'man', wantsToMeet: 'men',
    photos: ['dan-1'],
    blurb: "Dan is a nurse on nights who still turns up to Saturday football. Dry sense of humour. Makes a very good negroni and a very bad pun.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', smokes: 'No', drinks: 'Sometimes', job: 'Nurse' },
    extras: { interests: ['Football', 'Cocktails', 'Swimming', 'Podcasts'], prompts: [{ question: 'The thing about me is', answer: "I'll remember your coffee order after one go." }], pets: 'Two cats' },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'jordan', firstName: 'Jordan', age: 29, city: 'Sydney', gender: 'non-binary', wantsToMeet: 'everyone',
    photos: ['jordan-1'],
    blurb: "Jordan runs a small bike repair shop in Marrickville and knows every good bakery on the ride home. Quiet until the subject is films, then not quiet at all.",
    dealBreakers: { lookingFor: 'Open to seeing', hasChildren: 'No', smokes: 'No', drinks: 'Rarely', job: 'Bike mechanic' },
    extras: { interests: ['Cycling', 'Film', 'Baking', 'Board games'], prompts: [{ question: 'Call me when', answer: 'Your bike makes a noise you cannot explain.' }], music: 'Soundtracks, mostly' },
    shareableCardOn: true, mutualFriends: 1,
  },
  {
    id: 'ava', firstName: 'Ava', age: 28, city: 'Sydney', gender: 'woman', wantsToMeet: 'women',
    photos: ['ava-1'],
    blurb: "Ava teaches year four and has the patience to prove it. Climbs on weekends, reads on the bus, and will absolutely make you a playlist.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Not sure', smokes: 'No', drinks: 'Sometimes', job: 'Primary teacher' },
    extras: { interests: ['Climbing', 'Reading', 'Playlists', 'Camping'], prompts: [{ question: 'A perfect Sunday', answer: 'Up early, a wall, then pancakes.' }], pets: 'Wants a dog' },
    shareableCardOn: false, mutualFriends: 2,
  },
  {
    id: 'ruby', firstName: 'Ruby', age: 31, city: 'Sydney', gender: 'woman', wantsToMeet: 'men',
    photos: ['ruby-1'],
    blurb: "Midwife by day, bad salsa dancer by night. I'll ask too many questions and remember every answer. Looking for someone curious, kind and up for a dawn swim.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Yes', smokes: 'No', drinks: 'Sometimes', job: 'Midwife' },
    extras: { interests: ['Ocean swimming', 'Salsa', 'Podcasts', 'Markets'], prompts: [{ question: 'Call me when', answer: 'You want company for a 6am swim.' }], languages: ['English', 'Spanish'] },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'nina', firstName: 'Nina', age: 38, city: 'Sydney', gender: 'woman', wantsToMeet: 'men',
    photos: ['nina-1'],
    blurb: "Run my own bakery, so yes, I'm up at 4am. Big laugh, strong opinions, soft heart. Want someone who can hold a conversation and doesn't mind flour on everything.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Not sure', smokes: 'No', drinks: 'Sometimes', job: 'Baker, owns the bakery' },
    extras: { interests: ['Baking', 'Live music', 'Gardening', 'Road trips'], prompts: [{ question: 'The thing about me is', answer: 'I will feed you whether you are hungry or not.' }], music: 'Loud, in the kitchen, before dawn' },
    shareableCardOn: true, mutualFriends: 1,
  },
  {
    id: 'sophie', firstName: 'Sophie', age: 27, city: 'Sydney', gender: 'woman', wantsToMeet: 'men',
    photos: ['sophie-1'],
    blurb: "Graphic designer, plant hoarder, terrible at texting back but brilliant in person. Let's skip the small talk and get straight to your worst holiday story.",
    dealBreakers: { lookingFor: 'Open to seeing', hasChildren: 'No', smokes: 'No', drinks: 'Sometimes', job: 'Graphic designer' },
    extras: { interests: ['Plants', 'Film', 'Op shops', 'Ceramics'], prompts: [{ question: "I'm weirdly good at", answer: 'Keeping a fiddle-leaf fig alive.' }], pets: 'Forty plants, one cat' },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'jack', firstName: 'Jack', age: 34, city: 'Sydney', gender: 'man', wantsToMeet: 'women',
    photos: ['jack-1'],
    blurb: "Builder by trade, terrible at small talk, great at long ones. I'll cook you dinner before I tell you my star sign. Looking for someone who laughs first and thinks later.",
    dealBreakers: { heightCm: 185, lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Open to it', smokes: 'No', drinks: 'Sometimes', job: 'Builder' },
    extras: { interests: ['Cooking', 'Fishing', 'Footy', 'Camping'], prompts: [{ question: 'Call me when', answer: 'The shelf you bought does not fit.' }], starSign: 'Ask me after dinner' },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'mateo', firstName: 'Mateo', age: 29, city: 'Sydney', gender: 'man', wantsToMeet: 'women',
    photos: ['mateo-1'],
    blurb: "Surf at dawn, read at night, still ring my nan every Sunday. Mates say I'm loyal to a fault. I'd say I just know a good thing when I find it.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Yes', smokes: 'No', drinks: 'Rarely', job: 'Physio' },
    extras: { interests: ['Surfing', 'Reading', 'Football', 'Cooking'], prompts: [{ question: 'A perfect Sunday', answer: 'Dawn surf, then a long call with my nan.' }], languages: ['English', 'Spanish'] },
    shareableCardOn: true, mutualFriends: 3,
  },
  {
    id: 'ruth', firstName: 'Ruth', age: 55, city: 'Sydney', gender: 'woman', wantsToMeet: 'everyone',
    photos: ['ruth-1'],
    blurb: "Ruth has just sold the business and bought a kayak. Warm, curious, newly free on weekdays. Will talk you into a swim in July.",
    dealBreakers: { lookingFor: 'Open to seeing', hasChildren: 'Yes, grown up', smokes: 'No', drinks: 'Sometimes', job: 'Recently retired' },
    extras: { interests: ['Kayaking', 'Ocean swimming', 'Theatre', 'Travel'], prompts: [{ question: 'A perfect Sunday', answer: 'Swim, paper, a long lunch with people who argue well.' }], languages: ['English', 'Greek'] },
    shareableCardOn: true, mutualFriends: 1,
  },
  {
    id: 'nico', firstName: 'Nico', age: 33, city: 'Sydney', gender: 'man', wantsToMeet: 'men',
    photos: ['nico-1'],
    blurb: "Nico is a sound engineer who can fix a wobbly table with a drink coaster. Loud laugh, good listener. Plays five-a-side and loses with grace.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', smokes: 'No', drinks: 'Sometimes', job: 'Sound engineer' },
    extras: { interests: ['Live music', 'Football', 'Cooking', 'Vinyl'], prompts: [{ question: "I'm weirdly good at", answer: 'Knowing which speaker is blown.' }], music: 'All of it' },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'theo', firstName: 'Theo', age: 38, city: 'Sydney', gender: 'man', wantsToMeet: 'men',
    photos: ['theo-1'],
    blurb: "Theo teaches high school history and coaches the debating team, so he will win the argument and then apologise for it. Good at long walks and longer dinners.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Open to it', smokes: 'No', drinks: 'Sometimes', job: 'History teacher' },
    extras: { interests: ['History', 'Cooking', 'Bushwalking', 'Theatre'], prompts: [{ question: 'A perfect Sunday', answer: 'A long walk, a longer lunch, and no marking.' }], languages: ['English', 'Greek'] },
    shareableCardOn: true, mutualFriends: 2,
  },
  {
    id: 'zoe', firstName: 'Zoe', age: 30, city: 'Sydney', gender: 'woman', wantsToMeet: 'women',
    photos: ['zoe-1'],
    blurb: "Zoe is a vet nurse with a rescue greyhound called Pickle. Straight talker, big laugh. Knows the best dumplings in every suburb.",
    dealBreakers: { lookingFor: 'Something serious', hasChildren: 'No', wantsChildren: 'Open to it', smokes: 'No', drinks: 'Rarely', job: 'Vet nurse' },
    extras: { interests: ['Dogs', 'Dumplings', 'Netball', 'Road trips'], prompts: [{ question: 'Call me when', answer: 'You need to know if that plant is poisonous.' }], pets: 'A greyhound called Pickle' },
    shareableCardOn: true, mutualFriends: 1,
  },
];

// Vouches on the singles. Two per person, the first is pinned.
export const VOUCHES: Vouch[] = [
  v('leo', 'Tom', 'Football team, 6 years', 'Feeds ten people without breaking a sweat. Laughs at his own jokes.', true),
  v('leo', 'Jess', 'School friends', 'The one who remembers your birthday and your dog’s birthday.'),
  v('mia', 'Priya', 'Uni friends, 8 years', 'Kind, sharp, terrible at mini golf. The friend everyone calls first.', true),
  v('mia', 'Tom', 'Through Priya', 'Turns a boring night into a good one without trying.'),
  v('dan', 'Sam', 'Football team, 5 years', 'Never late, never flaky. Drinks that are too strong, on purpose.', true),
  v('dan', 'Jess', 'Neighbours', 'Looks after everyone on the street. Including the cats.'),
  v('jordan', 'Sam', 'Cycling club', 'Fixed my bike at 6am in the rain and would not take money.', true),
  v('jordan', 'Priya', 'Friend of a friend', 'Quietly the funniest person in any room.'),
  v('ava', 'Jess', 'Teaching together, 4 years', 'Thirty kids adore her. So will you.', true),
  v('ava', 'Priya', 'Climbing gym', 'Patient with beginners, ruthless at cards.'),
  v('ruby', 'Jess', 'Best friends since school', 'She’s the one you call at 2am. And she always picks up.', true),
  v('ruby', 'Priya', 'Swimming group', 'Asks the question everyone else is thinking.'),
  v('nina', 'Tom', 'Her brother', 'Fiercely loyal. You’ll never leave her house hungry.', true),
  v('nina', 'Sam', 'Buys bread from her daily', 'Remembers your order and your mother’s name.'),
  v('sophie', 'Ava', 'Her flatmate', 'Makes everyone feel like the most interesting person in the room.', true),
  v('sophie', 'Jess', 'Design school', 'Terrible at texting back. Worth the wait.'),
  v('jack', 'Sam', 'His mate', 'First to show up, last to leave. Every time.', true),
  v('jack', 'Tom', 'Built my deck', 'Says little, does a lot.'),
  v('mateo', 'Lucia', 'His sister', 'He’ll remember your coffee order after one date.', true),
  v('mateo', 'Sam', 'Surf club', 'Loyal to a fault, and that is not a fault.'),
  v('ruth', 'Jess', 'My old boss', 'Taught me how to run a meeting and how to leave one.', true),
  v('ruth', 'Priya', 'Swimming group', 'Swims in July. Laughs the loudest. Means every word.'),
  v('nico', 'Sam', 'Band mates, 6 years', 'Hears things nobody else does. Will fix your speakers for a beer.', true),
  v('nico', 'Tom', 'Five-a-side', 'Loses with grace, wins without gloating.'),
  v('theo', 'Jess', 'Taught together, 5 years', 'Remembers everything you tell him. The calmest person in any room.', true),
  v('theo', 'Sam', 'Book club', 'Will argue the other side just to help you think.'),
  v('zoe', 'Jess', 'Netball, 3 years', 'Straight talker with the biggest heart on the court.', true),
  v('zoe', 'Priya', 'Through Pickle the greyhound', 'Her dog loves her, and that dog is a good judge.'),
];

function v(about: string, mm: string, how: string, line: string, pinned = false): Vouch {
  return { id: `v-${about}-${mm.toLowerCase()}`, aboutPersonId: about, matchmakerFirstName: mm, howTheyKnow: how, line, status: 'approved', pinned };
}

export function personById(id: string) {
  return SINGLES.find((p) => p.id === id);
}

export function vouchesFor(personId: string) {
  return VOUCHES.filter((x) => x.aboutPersonId === personId);
}

export function pinnedVouchesFor(personId: string) {
  const all = vouchesFor(personId);
  const pinned = all.filter((x) => x.pinned);
  return pinned.length ? pinned : all.slice(0, 2);
}

function wanted(wants: WantsToMeet, them: Person) {
  return wants === 'everyone' || (wants === 'women' && them.gender === 'woman') || (wants === 'men' && them.gender === 'man');
}

function compatible(you: { gender: Gender; wantsToMeet: WantsToMeet }, them: Person) {
  const youWantThem = you.wantsToMeet === 'everyone' || (you.wantsToMeet === 'women' && them.gender === 'woman') || (you.wantsToMeet === 'men' && them.gender === 'man');
  const theyWantYou = them.wantsToMeet === 'everyone' || (them.wantsToMeet === 'women' && you.gender === 'woman') || (them.wantsToMeet === 'men' && you.gender === 'man');
  return youWantThem && theyWantYou;
}

// Everyone the tester could be introduced to, best fits first. Respects both sides' "who
// do you want to meet". If fewer than `floor` people fit both ways, it is topped up with
// people who match what the tester asked for, so nobody gets an empty screen.
export function candidateIntros(you: { gender: Gender; wantsToMeet: WantsToMeet }, floor: number) {
  const leads = ['theo', 'nico', 'dan', 'zoe', 'ava', 'jordan', 'ruth', 'sophie', 'nina', 'ruby', 'mateo', 'jack', 'leo', 'mia'];
  const ordered = [...SINGLES].sort((a, b) => leads.indexOf(b.id) - leads.indexOf(a.id));
  const mutual = ordered.filter((p) => compatible(you, p));
  const oneWay = ordered.filter((p) => !mutual.includes(p) && wanted(you.wantsToMeet, p));
  const chosen = mutual.length >= floor ? mutual : [...mutual, ...oneWay].slice(0, floor);
  return chosen.map((p) => ({ personId: p.id, theirFriend: pinnedVouchesFor(p.id)[0].matchmakerFirstName }));
}

// Scripted chat replies, per person. The first reply references the vouch.
export const CHAT_SCRIPTS: Record<string, string[]> = {
  mia: ["Priya says you're terrible at karaoke. True?", "Ha. I'm worse at mini golf. Rematch over a drink instead?", "Thursday works for me. Somewhere with a decent wine list?"],
  leo: ["Tom says you're the best cook he knows. I thought that was me.", 'Only one way to settle it. I do a decent Sunday roast.', "I'm free Thursday if you want to judge."],
  dan: ['Sam introduced us. He does not do that lightly.', 'I finish nights on Wednesday, so Thursday I am human again.', 'There is a bar near Central that does a proper negroni.'],
  jordan: ['Sam says you will drive two hours to move a couch. Good to know.', 'I have a couch. Joking. Mostly.', 'Coffee Thursday? I know a bakery that is worth the ride.'],
  ava: ["Jess said you'd be fun. She is usually right.", 'How do you feel about climbing? No pressure. Pancakes after either way.', 'Thursday evening is good for me.'],
  ruby: ['Jess says you are worth getting up early for. Big call.', 'Dawn swim Thursday? I promise it is warmer than it looks.', 'Bronte, 6:30. Coffee after, on me.'],
  nina: ['Tom introduced us, and Tom does not like anyone.', 'I finish at the bakery by two most days. Thursday afternoon?', 'I will bring something with too much butter in it.'],
  sophie: ['Ava says you are good in a crisis. I have a plant emergency.', 'Thursday after work? I promise to text back this time.', 'There is a bar in Enmore with good light and bad wine. Perfect.'],
  jack: ['Sam says you laugh first and think later. Same.', 'Thursday I knock off at four. Dinner at mine or somewhere neutral?', 'Neutral it is. The Rose, seven?'],
  mateo: ['My sister introduced us, which means I will hear about it if I mess this up.', 'Surf is small Thursday morning. Coffee after?', 'Seven at the Rose works too. Less sand.'],
  hannah: ['Priya told me you show up every time. That is my favourite quality in a person.', 'I have a free Thursday, which almost never happens.', 'Pub quiz? I warn you, I am competitive.'],
  marcus: ['Tom says you can cook. I can build the table.', 'Thursday after work suits me. Somewhere quiet?', 'There is a wine bar in Surry Hills with good light.'],
  ruth: ['Jess speaks very highly of you, and she is hard to impress.', 'I am free most weekdays now, which is still a novelty.', 'Lunch Thursday? Somewhere near the water.'],
  nico: ['Sam says you ask good questions. I have a few of my own.', 'Thursday I am not working. Gig or a drink?', 'There is a small bar in Newtown with a good jukebox.'],
  theo: ['Jess says you are worth a long dinner. I take that seriously.', 'Thursday? I have no marking for once.', 'The Rose at seven. I will try not to turn it into a debate.'],
  zoe: ['Jess introduced us. She has good taste in people and terrible taste in dumplings.', 'Thursday? I know a place. Pickle can stay home.', 'Seven okay? It gets busy.'],
};

export const DEFAULT_PLAN = { day: 'Thursday', time: '7:00 pm', venue: 'The Rose Hotel, Chippendale' };

// The matchmaker's pairing (M4), shown once the tester has vouched for someone.
export const PAIRING = { a: 'Mia', b: 'Leo' };
