export type Gender = 'woman' | 'man' | 'non-binary';
export type WantsToMeet = 'women' | 'men' | 'everyone';
export type Purpose = 'date' | 'friend' | 'travel' | 'work';

export type DealBreakers = {
  heightCm?: number;
  lookingFor?: string;
  hasChildren?: string;
  wantsChildren?: string;
  smokes?: string;
  drinks?: string;
  job?: string;
};

export type Prompt = { question: string; answer: string };

export type Extras = {
  voiceIntro?: { seconds: number } | null;
  prompts?: Prompt[];
  interests?: string[];
  education?: string;
  pets?: string;
  languages?: string[];
  religion?: string;
  politics?: string;
  starSign?: string;
  music?: string;
  // The tester's own job and height, typed in their own words. Optional like the rest.
  job?: string;
  height?: string;
};

export type Person = {
  id: string;
  firstName: string;
  // A number in the demo. In the live app, an age range such as "26–30".
  age: number | string;
  city: string;
  gender: Gender;
  wantsToMeet: WantsToMeet;
  photos: string[]; // keys into src/data/photos.ts
  blurb: string;
  dealBreakers: DealBreakers;
  extras: Extras;
  shareableCardOn: boolean;
  mutualFriends?: number;
};

export type VouchStatus = 'pending' | 'approved' | 'declined';

export type Vouch = {
  id: string;
  aboutPersonId: string;
  matchmakerFirstName: string;
  howTheyKnow: string;
  line: string; // max 150 characters
  status: VouchStatus;
  pinned: boolean;
  // Live: the friend passed the request on to someone who knows more single people.
  passedOn?: boolean;
};

export type IntroStatus = 'new' | 'saidHi' | 'declined' | 'matched';

export type Intro = {
  id: string;
  forPersonId: string;
  personId: string;
  purpose: Purpose;
  viaMatchmaker: string;
  chain?: string; // e.g. "Vouched by Sam, a friend of Priya"
  status: IntroStatus;
  theySaidHi: boolean; // demo: whether the other person will match
};

export type Match = {
  id: string;
  introId: string;
  tellMatchmakerA: boolean;
  tellMatchmakerB: boolean;
};

export type Membership = {
  status: 'free' | 'paid';
  paidAt?: string;
  // Live only: where to send the person to pay, straight after they tap the button.
  checkoutUrl?: string | null;
  lastPaymentButton?: 'pay' | 'notNow';
};

export type ChatMessage = {
  id: string;
  matchId: string;
  from: 'me' | 'them';
  text: string;
  at: string;
  // A voice message or a photo instead of words. Both are simulated in the prototype.
  kind?: 'voice' | 'photo';
  seconds?: number;
  photoId?: string;
  // The tester has hearted this message.
  hearted?: boolean;
  // Live only: the other person has read it, or the automatic check stopped it.
  read?: boolean;
  held?: boolean;
};

export type DatePlan = {
  matchId: string;
  day: string;
  time: string;
  venue: string;
  shareWithFriend: boolean;
};

export type DateFeedback = 'loved' | 'nice' | 'wrong';

export type VouchedFriend = {
  id: string;
  firstName: string;
  howTheyKnow: string;
  line: string;
  status: 'invited' | 'joined' | 'live';
  picks: string[]; // first names of people the tester chose to introduce them to
};

export type Tone = 'warm' | 'funny' | 'straight';
