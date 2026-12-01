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
};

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
      reset: () => set({ ...initialState }),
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
}
