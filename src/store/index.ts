// All prototype state, in one Zustand store persisted to device storage
// (AsyncStorage on native, localStorage on web). Only the mock services write here.
// Screens read through the hooks in src/services.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Scheme } from '@/theme';
import type {
  ChatMessage, DateFeedback, DatePlan, DealBreakers, Extras, Gender, Intro, Match, Membership,
  Person, Tone, Vouch, VouchedFriend, WantsToMeet,
} from '@/types';

export type Draft = {
  firstName: string;
  city: string;
  gender: Gender | null;
  wantsToMeet: WantsToMeet | null;
  photos: string[];
  dealBreakers: DealBreakers;
  // What the tester will and won't accept in the other person. Several answers per row.
  dealPrefs?: Record<string, string[]>;
  extras: Extras;
  // Live: one of the server's ranges, such as "26-30".
  ageRange?: string | null;
};

export type State = {
  scheme: Scheme;
  firstOpenedAt: string | null;
  endCardShown: boolean;
  door: 'single' | 'friend' | null;

  selfieChecked: boolean;
  draft: Draft;
  you: Person | null;

  contactsAllowed: boolean | null; // the simulated address book permission
  asked: string[];
  vouches: Vouch[];
  blurbConsented: boolean;
  blurbTone: Tone | null;

  intros: Intro[];
  matches: Match[];
  messages: ChatMessage[];
  // Read receipts are on unless the tester turns them off. Chats the tester has blocked.
  readReceipts?: boolean;
  blocked?: string[];
  plans: DatePlan[];
  feedback: Record<string, DateFeedback>;
  membership: Membership;

  vouchedFriends: VouchedFriend[];
  pairingDecision: 'yes' | 'no' | null;
  invitedBy: string | null;

  // --- live only: what the server has told this phone --------------------------------
  token: string | null;                       // the sign-in for this device
  people: Record<string, Person>;             // other people's cards, keyed by introduction id
  lines: Record<string, { by: string; how: string; line: string }[]>;
  introMeta: Record<string, IntroMeta>;
  testerCode: string | null;                  // closed testing: the code from a tester's link, kept so it is never asked for
  // A friend's line, written before signing in. Sent once they have signed in.
  pendingLine: { me: string; how: string; line: string } | null;
  asks: Ask[];                                // links this person has sent
  askLabels: Record<string, string>;          // the friend each link went to. Kept on this phone only.
  pendingLink: { kind: 'ask' | 'join' | 'meet'; code: string } | null; // a link opened before signing in
  serverMe: ServerMe | null;
};

export type IntroMeta = { locked: boolean; why: string | null; age: number | string | null; city: string; askedFirst: boolean; matchId: string | null; myDecision: 'yes' | 'no' | null };
export type Ask = { id: string; kind: string; state: 'sent' | 'opened' | 'replied' | 'expired' | 'cancelled'; createdAt: string };
export type ServerMe = { profileComplete: boolean; consents: string[]; photos: { id: string; status: string; url: string }[]; staff: boolean; paused: boolean; isSingle: boolean };

export const emptyDraft: Draft = {
  firstName: '',
  city: 'Sydney',
  gender: null,
  wantsToMeet: null,
  photos: [],
  dealBreakers: {},
  extras: {},
};

export const initialState: State = {
  scheme: 'dark',
  firstOpenedAt: null,
  endCardShown: false,
  door: null,
  selfieChecked: false,
  draft: emptyDraft,
  you: null,
  contactsAllowed: null,
  asked: [],
  vouches: [],
  blurbConsented: false,
  blurbTone: null,
  intros: [],
  matches: [],
  messages: [],
  plans: [],
  feedback: {},
  membership: { status: 'free' },
  vouchedFriends: [],
  pairingDecision: null,
  invitedBy: null,
  token: null,
  people: {},
  lines: {},
  introMeta: {},
  testerCode: null,
  pendingLine: null,
  asks: [],
  askLabels: {},
  pendingLink: null,
  serverMe: null,
};

type Actions = {
  patch: (p: Partial<State> | ((s: State) => Partial<State>)) => void;
  reset: () => void;
};

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initialState,
      patch: (p) => set((s) => (typeof p === 'function' ? p(s) : p)),
      // Starting again keeps the tester code: it belongs to the phone, not to an account.
      reset: () => set((s) => ({ ...initialState, testerCode: s.testerCode ?? null })),
    }),
    {
      name: 'crux-prototype-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export async function clearPersistedState() {
  useStore.getState().reset();
  await useStore.persist.clearStorage();
  // Save again straight away, so what reset deliberately kept is still there after a reload.
  useStore.getState().patch({});
}
