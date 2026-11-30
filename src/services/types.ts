// The service layer. Screens call these interfaces and nothing else, so a backend can
// replace the mocks in src/services/mock without touching a screen.

import type {
  DateFeedback, DatePlan, DealBreakers, Extras, Gender, Intro, Match, Membership, Person, Tone, Vouch, VouchedFriend, WantsToMeet,
} from '@/types';
import type { Draft } from '@/store';

export interface AuthService {
  /** S1: the real app sends an SMS code. The mock accepts fixed values. */
  startWithPhone(mobile: string, dob: string): Promise<void>;
  /** S2: selfie liveness check. Resolves true when the check passes. */
  selfieCheck(): Promise<boolean>;
  /** "Reset demo": clear everything on this device. */
  resetDemo(): Promise<void>;
}

export interface ProfileService {
  updateDraft(patch: Partial<Draft>): void;
  setDealBreakers(d: DealBreakers): void;
  setExtras(e: Extras): void;
  /** Turns the draft into a Person. Called at the end of S3. */
  commitDraft(): Person;
  setBlurb(text: string, tone: Tone | null): void;
  setShareableCard(on: boolean): void;
  /** Who the tester sees: a single by id, or the tester's own profile. */
  getPerson(id: string): Person | undefined;
}

export interface VouchService {
  /** S4: ask a demo friend. The vouch arrives after a short delay. */
  ask(matchmakerId: string): Promise<void>;
  approve(vouchId: string): void;
  decline(vouchId: string): void;
  askForChange(vouchId: string): void;
  pin(vouchId: string, pinned: boolean): void;
  /** M1: the tester vouches for a friend. */
  vouchForFriend(input: { firstName: string; howTheyKnow: string; line: string }): VouchedFriend;
  /** M2: accept an invite that carried a vouch from `matchmakerFirstName`. */
  acceptInvite(matchmakerFirstName: string): void;
  /** M4: the matchmaker's answer to a suggested pairing. */
  answerPairing(agree: boolean): void;
  vouchesFor(personId: string): Vouch[];
  pinnedFor(personId: string): Vouch[];
}

export type IntroPreview = { id: string; personId: string; viaMatchmaker: string; chain?: string };

export interface IntrosService {
  /** The tease: who this week's intros would be for someone like this. Faces are shown blurred. */
  preview(who: { gender: Gender; wantsToMeet: WantsToMeet }): IntroPreview[];
  /** Builds this week's intros for the tester once they are live. Idempotent. */
  ensureWeek(): Intro[];
  sayHi(introId: string): { match: Match | null };
  decline(introId: string): void;
  tellMatchmaker(matchId: string, tell: boolean): void;
}

export interface ChatService {
  send(matchId: string, text: string): Promise<void>;
  /** Scripted opener from the other person when a chat first opens. */
  open(matchId: string): Promise<void>;
  planDate(plan: DatePlan): void;
  feedback(matchId: string, answer: DateFeedback): void;
}

export interface BillingService {
  /** I4: the prototype takes no payment. Records which button was tapped. */
  pay(): Promise<Membership>;
  notNow(): Membership;
}

export interface AiService {
  consent(): void;
  /** S6: three tones drafted from the approved vouches, chips and first name. */
  drafts(): Record<Tone, string>;
}

export type Services = {
  auth: AuthService;
  profile: ProfileService;
  vouch: VouchService;
  intros: IntrosService;
  chat: ChatService;
  billing: BillingService;
  ai: AiService;
};
