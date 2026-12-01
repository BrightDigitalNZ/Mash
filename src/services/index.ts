// Screens import from here only. Swap `mockServices` for a real implementation of
// `Services` to connect a backend; the hooks keep working as long as the store is fed.

import { useMemo } from 'react';

import { MIN_VOUCHES } from '../../config';
import { SINGLES } from '@/data/demo';
import { useStore } from '@/store';
import type { Match, Person } from '@/types';
import { LIVE } from '@/live/api';
import { liveServices } from './live';
import { mockServices } from './mock';
import type { Services } from './types';

// Real accounts when the app was built with a server address, the made-up demo otherwise.
export const services: Services = LIVE ? liveServices : mockServices;
export type { Services } from './types';

// --- read hooks ---------------------------------------------------------------

export const useScheme = () => useStore((s) => s.scheme);
export const useYou = () => useStore((s) => s.you);
export const useDraft = () => useStore((s) => s.draft);
export const useVouches = () => useStore((s) => s.vouches);
export const useAsked = () => useStore((s) => s.asked);
export const useIntros = () => useStore((s) => s.intros);
const NONE: string[] = [];
export const useBlocked = () => useStore((s) => s.blocked ?? NONE);
export const useReadReceipts = () => useStore((s) => s.readReceipts ?? true);
export const useMatches = () => {
  const all = useStore((s) => s.matches);
  const blocked = useBlocked();
  return useMemo(() => all.filter((m) => !blocked.includes(m.id)), [all, blocked]);
};
export const useMembership = () => useStore((s) => s.membership);
export const useVouchedFriends = () => useStore((s) => s.vouchedFriends);
export const usePairingDecision = () => useStore((s) => s.pairingDecision);
export const useBlurbConsented = () => useStore((s) => s.blurbConsented);
export const useInvitedBy = () => useStore((s) => s.invitedBy);
export const useDoor = () => useStore((s) => s.door);
export const useSelfieChecked = () => useStore((s) => s.selfieChecked);
export const useContactsAllowed = () => useStore((s) => s.contactsAllowed);
export const useFeedback = () => useStore((s) => s.feedback);
export const usePlans = () => useStore((s) => s.plans);

export const useApprovedVouches = () => {
  const vouches = useVouches();
  return useMemo(() => vouches.filter((v) => v.status === 'approved'), [vouches]);
};
export const useIsLive = () => {
  const you = useYou();
  const approved = useApprovedVouches();
  // In the live app, introductions show as soon as a friend has made one.
  return LIVE ? !!you : !!you && approved.length >= MIN_VOUCHES;
};
// Locked means the person's name and face are not shown yet. The live server decides this
// and simply does not send them. The demo works it out from the first card.
export const useIsLocked = () => {
  const paid = useMembership().status === 'paid';
  const intros = useIntros();
  const meta = useStore((s) => s.introMeta);
  return (introId: string) => (LIVE ? !!meta[introId]?.locked : !paid && introId !== intros[0]?.id);
};
export const useToken = () => useStore((s) => s.token);
export const useIntroMeta = () => useStore((s) => s.introMeta);
export const useAsks = () => useStore((s) => s.asks);
export const useServerMe = () => useStore((s) => s.serverMe);
export const usePendingLink = () => useStore((s) => s.pendingLink);
export const useMessages = (matchId: string) => {
  const all = useStore((s) => s.messages);
  return useMemo(() => all.filter((m) => m.matchId === matchId), [all, matchId]);
};
export const usePerson = (id: string | undefined): Person | undefined => {
  const you = useYou();
  if (!id) return undefined;
  if (id === 'you') return you ?? undefined;
  // eslint-disable-next-line react-hooks/rules-of-hooks -- LIVE never changes while the app runs
  if (LIVE) return useStore.getState().people[id];
  return SINGLES.find((p) => p.id === id);
};
export const useMatch = (matchId: string | undefined) => {
  const matches = useMatches();
  const intros = useIntros();
  const match: Match | undefined = matches.find((m) => m.id === matchId);
  const intro = intros.find((i) => i.id === match?.introId);
  const person = usePerson(intro?.personId);
  return { match, intro, person };
};

export function setScheme(scheme: 'dark' | 'light') {
  useStore.getState().patch({ scheme });
}
export function markEndCardShown() {
  useStore.getState().patch({ endCardShown: true });
}
export function markOpened() {
  const s = useStore.getState();
  if (!s.firstOpenedAt) s.patch({ firstOpenedAt: new Date().toISOString() });
}
export function setDoor(door: 'single' | 'friend') {
  useStore.getState().patch({ door });
}
