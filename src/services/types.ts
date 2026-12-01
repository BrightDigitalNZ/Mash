// The service layer. Screens call these interfaces and nothing else, so a backend can
// replace the mocks in src/services/mock without touching a screen.

import type {
  DateFeedback, DatePlan, DealBreakers, Extras, Intro, Match, Membership, Person, Tone, Vouch, VouchedFriend,
} from '@/types';
import type { Draft } from '@/store';

export interface AuthService {
  /** S1: the real app sends an SMS code. The mock accepts fixed values. */
  startWithPhone(mobile: string, dob: string): Promise<void>;
  /** S2: selfie liveness check. Resolves true when the check passes. */
  selfieCheck(): Promise<boolean>;
  /** The address book permission. The mock only records the answer; no contacts are read. */
  allowContacts(allow: boolean): void;
  /** "Reset demo": clear everything on this device. */
  resetDemo(): Promise<void>;
}

export interface ProfileService {
  updateDraft(patch: Partial<Draft>): void;
  setDealBreakers(d: DealBreakers): void;
  setDealPrefs(p: Record<string, string[]>): void;
  setExtras(e: Extras): void;
  /** Turns the draft into a Person. Called at the end of S3. */
  commitDraft(): Person;
  setBlurb(text: string, tone: Tone | null): void;
  setShareableCard(on: boolean): void;
  /** Who the tester sees: a single by id, or the tester's own profile. */
  getPerson(id: string): Person | undefined;
}

export interface VouchService {
  /** Ask a friend to write a line and introduce people. The real app sends them a message. */
  ask(matchmakerId: string, message?: string): Promise<void>;
  /** Demo only: every friend asked so far replies. The real app receives replies over time. */
  receiveReplies(): void;
  approve(vouchId: string): void;
  decline(vouchId: string): void;
  askForChange(vouchId: string): void;
  pin(vouchId: string, pinned: boolean): void;
  /** M1: the tester vouches for a friend. */
  vouchForFriend(input: { firstName: string; howTheyKnow: string; line: string; picks: string[] }): VouchedFriend;
  /** M2: accept an invite. The friend's line waits for the single to keep or hide it. */
  acceptInvite(invite: { from: string; howTheyKnow: string; line: string }): void;
  /** M4: the matchmaker's answer to a suggested pairing. */
  answerPairing(agree: boolean): void;
  vouchesFor(personId: string): Vouch[];
  pinnedFor(personId: string): Vouch[];
}

export interface IntrosService {
  /** Brings the tester's intros up to date with the friends who have introduced them.
   *  More friends, more intros. There is no weekly limit. Safe to call repeatedly. */
  sync(): Intro[];
  /** Yes to an introduction. Resolves with the match if the other person had already said yes. */
  sayHi(introId: string): Promise<{ match: Match | null }>;
  decline(introId: string): void;
  tellMatchmaker(matchId: string, tell: boolean): void;
}

export interface ChatService {
  send(matchId: string, text: string): Promise<void>;
  /** A simulated voice message or photo. */
  sendMedia(matchId: string, kind: 'voice' | 'photo'): Promise<void>;
  heart(messageId: string): void;
  setReadReceipts(on: boolean): void;
  /** Ends a chat for good. A reason means it was also reported. */
  block(matchId: string, reason?: string): void;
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
