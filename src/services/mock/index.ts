// Mock implementations. Every one reads and writes the local store and nothing else.

import { INTROS_PER_FRIEND, MIN_INTROS, MIN_VOUCHES, SELFIE_CHECK_MS, CHAT_REPLY_MS } from '../../../config';
import { CHAT_SCRIPTS, MATCHMAKERS, PAIRING, SINGLES, VOUCHES, VOUCHES_FOR_YOU, YOU_ID, candidateIntros, pinnedVouchesFor, vouchesFor } from '@/data/demo';
import { draftBlurbs } from '@/lib/blurb';
import { clearPersistedState, useStore, type Draft } from '@/store';
import type { DateFeedback, DatePlan, DealBreakers, Extras, Intro, Match, Membership, Person, Tone, Vouch, VouchedFriend } from '@/types';
import type { AiService, AuthService, BillingService, ChatService, IntrosService, ProfileService, Services, VouchService } from '../types';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10);
const get = () => useStore.getState();
const patch = (p: Parameters<ReturnType<typeof useStore.getState>['patch']>[0]) => get().patch(p);

export function approvedVouchCount() {
  return get().vouches.filter((v) => v.status === 'approved').length;
}
export function isLive() {
  return !!get().you && approvedVouchCount() >= MIN_VOUCHES;
}

const auth: AuthService = {
  async startWithPhone() {
    if (!get().firstOpenedAt) patch({ firstOpenedAt: new Date().toISOString() });
  },
  async selfieCheck() {
    await wait(SELFIE_CHECK_MS);
    patch({ selfieChecked: true });
    return true;
  },
  allowContacts(allow) {
    patch({ contactsAllowed: allow });
  },
  async resetDemo() {
    await clearPersistedState();
  },
};

const profile: ProfileService = {
  updateDraft(p: Partial<Draft>) {
    patch((s) => ({ draft: { ...s.draft, ...p } }));
  },
  setDealPrefs(p: Record<string, string[]>) {
    patch((s) => ({ draft: { ...s.draft, dealPrefs: p } }));
  },
  setDealBreakers(d: DealBreakers) {
    patch((s) => ({ draft: { ...s.draft, dealBreakers: d }, you: s.you ? { ...s.you, dealBreakers: d } : s.you }));
  },
  setExtras(e: Extras) {
    patch((s) => ({ draft: { ...s.draft, extras: e }, you: s.you ? { ...s.you, extras: e } : s.you }));
  },
  commitDraft() {
    const d = get().draft;
    const existing = get().you;
    const you: Person = {
      id: YOU_ID,
      firstName: d.firstName.trim() || 'You',
      age: 31,
      city: d.city || 'Sydney',
      gender: d.gender ?? 'woman',
      wantsToMeet: d.wantsToMeet ?? 'everyone',
      photos: d.photos,
      blurb: existing?.blurb ?? '',
      dealBreakers: d.dealBreakers,
      extras: d.extras,
      shareableCardOn: existing?.shareableCardOn ?? false,
      mutualFriends: 0,
    };
    // If who they want to meet changed and nothing has happened yet, rebuild the week.
    const changed = !!existing && (existing.gender !== you.gender || existing.wantsToMeet !== you.wantsToMeet);
    patch((s) => ({ you, door: 'single', intros: changed && s.matches.length === 0 ? [] : s.intros }));
    return you;
  },
  setBlurb(text: string, tone: Tone | null) {
    patch((s) => ({ you: s.you ? { ...s.you, blurb: text } : s.you, blurbTone: tone }));
  },
  setShareableCard(on: boolean) {
    patch((s) => ({ you: s.you ? { ...s.you, shareableCardOn: on } : s.you }));
  },
  getPerson(id: string) {
    if (id === YOU_ID) return get().you ?? undefined;
    return SINGLES.find((p) => p.id === id);
  },
};

const vouch: VouchService = {
  async ask(matchmakerId: string) {
    // The prototype sends nothing. It records that the friend was asked.
    if (get().asked.includes(matchmakerId)) return;
    patch((s) => ({ asked: [...s.asked, matchmakerId] }));
  },
  receiveReplies() {
    patch((s) => {
      const fresh: Vouch[] = [];
      for (const id of s.asked) {
        const tpl = VOUCHES_FOR_YOU[id];
        if (!tpl || s.vouches.some((v) => v.matchmakerFirstName === tpl.matchmakerFirstName)) continue;
        fresh.push({ id: `vy-${id}`, aboutPersonId: YOU_ID, status: 'pending', pinned: false, ...tpl });
      }
      return fresh.length ? { vouches: [...s.vouches, ...fresh] } : {};
    });
  },
  approve(id) {
    patch((s) => {
      const pinnedCount = s.vouches.filter((v) => v.pinned).length;
      return { vouches: s.vouches.map((v) => (v.id === id ? { ...v, status: 'approved', pinned: pinnedCount < 2 } : v)) };
    });
  },
  decline(id) {
    patch((s) => ({ vouches: s.vouches.map((v) => (v.id === id ? { ...v, status: 'declined', pinned: false } : v)) }));
  },
  askForChange(id) {
    // In the demo the friend "rewrites" straight away with a slightly different line.
    patch((s) => ({
      vouches: s.vouches.map((v) => (v.id === id ? { ...v, line: rewrite(v.line), status: 'pending' } : v)),
    }));
  },
  pin(id, pinned) {
    patch((s) => {
      const pinnedCount = s.vouches.filter((v) => v.pinned && v.id !== id).length;
      if (pinned && pinnedCount >= 2) return {};
      return { vouches: s.vouches.map((v) => (v.id === id ? { ...v, pinned } : v)) };
    });
  },
  vouchForFriend({ firstName, howTheyKnow, line, picks }) {
    const f: VouchedFriend = { id: uid(), firstName: firstName.trim(), howTheyKnow: howTheyKnow.trim(), line: line.trim().slice(0, 150), status: 'invited', picks };
    patch((s) => ({ vouchedFriends: [f, ...s.vouchedFriends], door: s.door ?? 'friend' }));
    // The demo moves earlier friends along so the list shows all three states.
    setTimeout(() => {
      patch((s) => ({
        vouchedFriends: s.vouchedFriends.map((x, i) => (i === 0 ? x : x.status === 'invited' ? { ...x, status: 'joined' } : x.status === 'joined' ? { ...x, status: 'live' } : x)),
      }));
    }, 1500);
    return f;
  },
  acceptInvite({ from, howTheyKnow, line }) {
    const name = from.trim() || 'A friend';
    patch((s) => {
      if (s.vouches.some((v) => v.matchmakerFirstName === name)) return { invitedBy: name, door: 'single' };
      const v: Vouch = { id: `vy-inv-${name.toLowerCase()}`, aboutPersonId: YOU_ID, status: 'pending', pinned: false, matchmakerFirstName: name, howTheyKnow, line: line.slice(0, 150) };
      const known = MATCHMAKERS.find((x) => x.firstName === name);
      return { vouches: [...s.vouches, v], asked: known ? [...new Set([...s.asked, known.id])] : s.asked, invitedBy: name, door: 'single' };
    });
  },
  answerPairing(agree) {
    patch({ pairingDecision: agree ? 'yes' : 'no' });
  },
  vouchesFor(personId) {
    if (personId === YOU_ID) return get().vouches.filter((v) => v.status === 'approved');
    return vouchesFor(personId);
  },
  pinnedFor(personId) {
    if (personId === YOU_ID) {
      const ok = get().vouches.filter((v) => v.status === 'approved');
      return [...ok.filter((v) => v.pinned), ...ok.filter((v) => !v.pinned)];
    }
    return pinnedVouchesFor(personId);
  },
};

function rewrite(line: string) {
  const alts: Record<string, string> = {
    'Best cook I know. Terrible at karaoke.': 'Cooks like a dream, sings like a drain. Worth it.',
    'Shows up, every time. Kind to everyone.': 'The reliable one. Kind without making a thing of it.',
  };
  return alts[line] ?? `${line.replace(/\.$/, '')}. Honestly.`;
}

const intros: IntrosService = {
  sync() {
    const s = get();
    if (!s.you) return [];
    const friends = s.vouches.filter((v) => v.status === 'approved').map((v) => v.matchmakerFirstName);
    if (friends.length < MIN_VOUCHES) return s.intros;
    const target = Math.max(MIN_INTROS, friends.length * INTROS_PER_FRIEND);
    const have = new Set(s.intros.map((i) => i.personId));
    const list: Intro[] = [...s.intros];
    for (const c of candidateIntros(s.you, MIN_INTROS)) {
      if (list.length >= target) break;
      if (have.has(c.personId)) continue;
      // If the tester's own friend wrote this person's line, that friend introduced them
      // directly. Otherwise the intro comes through one of the tester's friends.
      const direct = friends.includes(c.theirFriend);
      const via = direct ? c.theirFriend : friends[list.length % friends.length];
      list.push({
        id: `i-${c.personId}`, forPersonId: YOU_ID, personId: c.personId, purpose: 'date',
        viaMatchmaker: via,
        chain: direct ? undefined : `Introduced by ${c.theirFriend}, a friend of ${via}`,
        status: 'new', theySaidHi: true,
      });
    }
    if (list.length !== s.intros.length) patch({ intros: list });
    return list;
  },
  async sayHi(introId) {
    const intro = get().intros.find((i) => i.id === introId);
    if (!intro) return { match: null };
    if (intro.theySaidHi) {
      const match: Match = { id: `m-${intro.personId}`, introId, tellMatchmakerA: false, tellMatchmakerB: true };
      patch((s) => ({
        intros: s.intros.map((i) => (i.id === introId ? { ...i, status: 'matched' } : i)),
        matches: s.matches.some((m) => m.id === match.id) ? s.matches : [...s.matches, match],
      }));
      return { match };
    }
    patch((s) => ({ intros: s.intros.map((i) => (i.id === introId ? { ...i, status: 'saidHi' } : i)) }));
    return { match: null };
  },
  decline(introId) {
    patch((s) => ({ intros: s.intros.map((i) => (i.id === introId ? { ...i, status: 'declined' } : i)) }));
  },
  tellMatchmaker(matchId, tell) {
    patch((s) => ({ matches: s.matches.map((m) => (m.id === matchId ? { ...m, tellMatchmakerA: tell } : m)) }));
  },
};

function scriptFor(matchId: string) {
  const match = get().matches.find((m) => m.id === matchId);
  const intro = get().intros.find((i) => i.id === match?.introId);
  return { personId: intro?.personId ?? 'mia', lines: CHAT_SCRIPTS[intro?.personId ?? 'mia'] ?? CHAT_SCRIPTS.mia };
}

// The other person's next scripted line, after a pause.
async function reply(matchId: string) {
  const { lines } = scriptFor(matchId);
  const theirs = get().messages.filter((m) => m.matchId === matchId && m.from === 'them').length;
  if (theirs >= lines.length) return;
  const next = lines[Math.min(theirs, lines.length - 1)];
  await wait(CHAT_REPLY_MS);
  patch((s) => ({ messages: [...s.messages, { id: uid(), matchId, from: 'them', text: next, at: new Date().toISOString() }] }));
}

const chat: ChatService = {
  async open(matchId) {
    if (get().messages.some((m) => m.matchId === matchId)) return;
    const { lines } = scriptFor(matchId);
    await wait(900);
    patch((s) => ({ messages: [...s.messages, { id: uid(), matchId, from: 'them', text: lines[0], at: new Date().toISOString() }] }));
  },
  async send(matchId, text) {
    patch((s) => ({ messages: [...s.messages, { id: uid(), matchId, from: 'me', text, at: new Date().toISOString() }] }));
    await reply(matchId);
  },
  async sendMedia(matchId, kind) {
    const you = get().you;
    const media = kind === 'voice' ? { kind, seconds: 7, text: 'Voice message' } : { kind, photoId: you?.photos[0] ?? 'you-1', text: 'Photo' };
    patch((s) => ({ messages: [...s.messages, { id: uid(), matchId, from: 'me' as const, at: new Date().toISOString(), ...media }] }));
    await reply(matchId);
  },
  heart(messageId) {
    patch((s) => ({ messages: s.messages.map((m) => (m.id === messageId ? { ...m, hearted: !m.hearted } : m)) }));
  },
  setReadReceipts(on) {
    patch({ readReceipts: on });
  },
  block(matchId) {
    patch((s) => ({ blocked: [...(s.blocked ?? []), matchId] }));
  },
  planDate(plan: DatePlan) {
    patch((s) => ({ plans: [...s.plans.filter((p) => p.matchId !== plan.matchId), plan] }));
  },
  feedback(matchId, answer: DateFeedback) {
    patch((s) => ({ feedback: { ...s.feedback, [matchId]: answer } }));
  },
};

const billing: BillingService = {
  async pay() {
    const m: Membership = { status: 'paid', paidAt: new Date().toISOString(), lastPaymentButton: 'pay' };
    patch({ membership: m });
    return m;
  },
  notNow() {
    const m: Membership = { ...get().membership, lastPaymentButton: 'notNow' };
    patch({ membership: m });
    return m;
  },
};

const ai: AiService = {
  consent() {
    patch({ blurbConsented: true });
  },
  drafts() {
    const s = get();
    const you = s.you;
    return draftBlurbs({
      firstName: you?.firstName ?? (s.draft.firstName.trim() || 'You'),
      vouches: s.vouches.filter((v) => v.status === 'approved'),
      dealBreakers: you?.dealBreakers ?? s.draft.dealBreakers,
      interests: you?.extras.interests ?? s.draft.extras.interests,
    });
  },
};

export const mockServices: Services = { auth, profile, vouch, intros, chat, billing, ai };
export { PAIRING, VOUCHES, SINGLES };
