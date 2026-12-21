// The real thing: every call goes to the Nudge server. The server's answers are copied into
// the same local store the demo uses, so the screens read their data the same way in both.
// The server decides who may see what. Nothing here can widen that: a card the server did
// not send cannot be shown.
import { api } from '@/live/api';
import { clearPersistedState, useStore, type Ask, type IntroMeta, type ServerMe } from '@/store';
import type { ChatMessage, Extras, Intro, Match, Membership, Person, Vouch, VouchedFriend } from '@/types';
import type { Services } from '../types';

const get = () => useStore.getState();
const patch = (p: Parameters<ReturnType<typeof useStore.getState>['patch']>[0]) => get().patch(p);
const quiet = (p: Promise<unknown>) => { p.catch(() => {}); };

type ServerIntro = {
  id: string; via: string | null; viaFriendOf?: string | null; why: string | null; myDecision: 'yes' | 'no' | null; matchId: string | null; askedFirst: boolean; locked: boolean;
  age: number | string | null; city: string; firstName?: string; gender?: Person['gender']; blurb?: string; extras?: Extras; photos?: string[];
  lines?: { by: string; howTheyKnow: string; line: string }[];
};

// The answers the server refuses to store. Stripped before sending.
function cleanExtras(e: Extras): Extras {
  const { religion: _r, politics: _p, ...rest } = e as Extras & { religion?: string; politics?: string };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) {
    if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) continue;
    out[k] = k === 'prompts' ? (v as Extras['prompts'])!.filter((p) => p && p.question && p.answer) : v;
  }
  return out as Extras;
}

// Pulls everything this person is entitled to and replaces the local copy with it.
let syncing: Promise<void> | null = null;
export function sync(opts: { adoptDraft?: boolean } = {}): Promise<void> {
  if (!get().token) return Promise.resolve();
  syncing ??= (async () => {
    try {
      const [me, lines, intros, matches, friends, asks] = await Promise.all([
        api('GET', '/me'), api('GET', '/endorsements'), api<ServerIntro[]>('GET', '/intros'), api('GET', '/matches'), api('GET', '/friends'), api('GET', '/invitations'),
      ]);
      const s = get();
      const you: Person | null = me.firstName ? {
        id: 'you', firstName: me.firstName, age: me.age ?? 0, city: me.city, gender: me.gender ?? 'woman', wantsToMeet: me.wantsToMeet ?? 'everyone',
        photos: me.photos.map((p: { url: string }) => p.url), blurb: me.blurb, dealBreakers: {}, extras: me.extras ?? {}, shareableCardOn: me.openToSuggestions,
      } : null;
      const vouches: Vouch[] = lines.map((l: any) => ({ id: l.id, aboutPersonId: 'you', matchmakerFirstName: l.by, howTheyKnow: l.howTheyKnow, line: l.line, status: l.status, pinned: l.pinned, passedOn: !!l.passedOn }));
      const people: Record<string, Person> = {};
      const cardLines: Record<string, { by: string; how: string; line: string }[]> = {};
      const meta: Record<string, IntroMeta> = {};
      const introList: Intro[] = intros.map((i) => {
        people[i.id] = { id: i.id, firstName: i.firstName ?? '', age: i.age ?? 0, city: i.city, gender: i.gender ?? 'woman', wantsToMeet: 'everyone', photos: i.photos ?? [], blurb: i.blurb ?? '', dealBreakers: {}, extras: i.extras ?? {}, shareableCardOn: false };
        cardLines[i.id] = (i.lines ?? []).map((l) => ({ by: l.by, how: l.howTheyKnow, line: l.line }));
        meta[i.id] = { locked: i.locked, why: i.why, age: i.age, city: i.city, askedFirst: i.askedFirst, matchId: i.matchId, myDecision: i.myDecision };
        return { id: i.id, forPersonId: 'you', personId: i.id, purpose: 'date', viaMatchmaker: i.via ?? 'a friend', chain: i.via && i.viaFriendOf ? `Introduced by ${i.via}, a friend of ${i.viaFriendOf}` : undefined, status: i.matchId ? 'matched' : i.myDecision === 'yes' ? 'saidHi' : i.myDecision === 'no' ? 'declined' : 'new', theySaidHi: !i.askedFirst };
      });
      const matchList: Match[] = matches.map((m: any) => ({ id: m.id, introId: m.introductionId, tellMatchmakerA: m.tellFriend, tellMatchmakerB: false }));
      const friendList: VouchedFriend[] = friends.map((f: any) => ({ id: f.id, firstName: f.firstName ?? '', howTheyKnow: f.howTheyKnow, line: f.line, status: f.status, picks: Array.from({ length: f.picks }, (_, n) => String(n)) }));
      const membership: Membership = { status: me.membership, paidAt: me.paidAt ?? undefined };
      const serverMe: ServerMe = { profileComplete: me.profileComplete, consents: me.consents, photos: me.photos, staff: me.staff, paused: me.paused, isSingle: me.isSingle };
      const adopt = opts.adoptDraft || !s.draft.firstName.trim();
      patch({
        you, vouches, people, lines: cardLines, introMeta: meta, intros: introList, matches: matchList, vouchedFriends: friendList, membership, serverMe,
        asks: asks as Ask[], readReceipts: me.readReceipts,
        draft: adopt && me.firstName ? { ...s.draft, firstName: me.firstName, city: me.city || s.draft.city, gender: me.gender, wantsToMeet: me.wantsToMeet, ageRange: me.ageRange ?? s.draft.ageRange ?? null, extras: me.extras ?? {}, dealPrefs: me.dealPrefs ?? {}, photos: me.photos.map((p: { url: string }) => p.url) } : s.draft,
      });
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

// --- the account: things only the live app does ---------------------------------------
export const account = {
  start: (phone: string, accessKey?: string) => api<{ sent: boolean; devCode?: string }>('POST', '/auth/start', { phone, ...(accessKey ? { accessKey } : {}) }),
  async verify(phone: string, code: string) {
    const out = await api<{ token: string; isNew: boolean }>('POST', '/auth/verify', { phone, code });
    patch({ token: out.token });
    await sync({ adoptDraft: true });
    return out;
  },
  async signOut() {
    await api('POST', '/auth/sign-out').catch(() => {});
    await clearPersistedState();
  },
  // The permissions given on the sign-in screen, recorded with the wording shown. Everyone
  // agrees to the terms. A single also agrees to being matched, which uses who they want to meet.
  async giveConsents(single: boolean) {
    await api('POST', '/me/consents', { purpose: 'terms' });
    if (!single) return;
    await api('POST', '/me/consents', { purpose: 'matching' });
    await api('POST', '/me/consents', { purpose: 'sensitive_information' });
  },
  async saveBasics(isSingle: boolean) {
    const d = get().draft;
    await api('PATCH', '/me', { firstName: d.firstName.trim(), city: d.city, ...(d.gender ? { gender: d.gender } : {}), ...(d.wantsToMeet ? { wantsToMeet: d.wantsToMeet } : {}), ...(d.ageRange ? { ageRange: d.ageRange } : {}), ...(isSingle ? { isSingle: true } : {}) });
    await sync();
  },
  saveName: async (firstName: string) => { await api('PATCH', '/me', { firstName: firstName.trim() }); await sync(); },
  createAsk: async () => { const out = await api<{ id: string; url: string; code: string }>('POST', '/invitations'); quiet(sync()); return out; },
  cancelAsk: async (id: string) => { await api('DELETE', `/invitations/${id}`); await sync(); },
  preview: (code: string) => api<{ state: 'open' | 'ended'; kind?: 'ask' | 'join' | 'meet' | 'pass'; from?: string; line?: string; howTheyKnow?: string; why?: string | null }>('GET', `/invitations/by-code/${encodeURIComponent(code)}`),
  replyToAsk: (code: string, howTheyKnow: string, line: string) => api<{ endorsementId: string }>('POST', `/invitations/by-code/${encodeURIComponent(code)}/reply`, { howTheyKnow, line }),
  startLine: (howTheyKnow: string, line: string) => api<{ endorsementId: string; url: string }>('POST', '/endorsements', { howTheyKnow, line }),
  passOn: (endorsementId: string) => api<{ url: string }>('POST', `/endorsements/${endorsementId}/pass-invitations`),
  inviteToMeet: (endorsementId: string, why?: string) => api<{ url: string }>('POST', `/endorsements/${endorsementId}/meet-invitations`, { ...(why ? { why } : {}) }),
  async accept(code: string) {
    const out = await api<{ kind: 'join' | 'meet' | 'pass'; introductionId?: string; endorsementId?: string; firstName?: string; line?: string | null }>('POST', `/invitations/by-code/${encodeURIComponent(code)}/accept`);
    patch({ pendingLink: null });
    await sync();
    return out;
  },
  async uploadPhoto(contentType: string, dataBase64: string) { await api('POST', '/me/photos', { contentType, dataBase64 }); await sync({ adoptDraft: true }); },
  async deletePhoto(id: string) { await api('DELETE', `/me/photos/${id}`); await sync({ adoptDraft: true }); },
  sendFeedback: (body: string) => api('POST', '/me/feedback', { body }),
  exportData: () => api('GET', '/me/export'),
  async deleteAccount() { await api('DELETE', '/me'); await clearPersistedState(); },
};

// Straight after signing in. Whatever was typed before the sign-in is saved now, the
// permissions ticked on the sign-in screen are recorded, and a link that was waiting is used.
// Returns where to go next.
// Permissions are recorded only when they were ticked in this visit, so signing back in
// never quietly gives one that was withdrawn.
export async function finishSignIn(opts: { single: boolean; consented: boolean; next?: string }): Promise<string> {
  const s = get();
  const me = s.serverMe;
  const d = s.draft;
  if (opts.consented) await account.giveConsents(opts.single);
  // A returning member keeps the profile they already have.
  if (me?.profileComplete) {
    const link = s.pendingLink;
    if (link && (link.kind === 'join' || link.kind === 'meet')) {
      const out = await account.accept(link.code);
      return out.kind === 'meet' ? '/(tabs)/intros' : '/signup/replies';
    }
    return opts.next && opts.next !== '/signup/friends' ? opts.next : '/(tabs)/intros';
  }
  if (opts.single && d.firstName.trim() && d.gender && d.wantsToMeet && d.ageRange) {
    await account.saveBasics(true);
    const link = get().pendingLink;
    if (link && (link.kind === 'join' || link.kind === 'meet')) {
      const out = await account.accept(link.code);
      return out.kind === 'meet' ? '/(tabs)/intros' : '/signup/replies';
    }
    return opts.next ?? '/signup/friends';
  }
  return opts.next ?? '/(tabs)/intros';
}

function introOf(matchId: string) {
  return get().matches.find((m) => m.id === matchId)?.introId;
}
async function loadMessages(matchId: string) {
  const out = await api<{ readReceipts: boolean; messages: { id: string; mine: boolean; kind: ChatMessage['kind'] | 'text'; text: string; hearted: boolean; held?: boolean; at: string; read?: boolean }[] }>('GET', `/matches/${matchId}/messages`);
  const fresh: ChatMessage[] = out.messages.map((m) => ({ id: m.id, matchId, from: m.mine ? 'me' : 'them', text: m.text, at: m.at, hearted: m.hearted, read: m.read, held: m.held, kind: m.kind === 'text' ? undefined : m.kind }));
  patch((s) => ({ messages: [...s.messages.filter((m) => m.matchId !== matchId), ...fresh] }));
  if (fresh.some((m) => m.from === 'them')) quiet(api('POST', `/matches/${matchId}/read`, {}));
}

export const liveServices: Services = {
  auth: {
    async startWithPhone() {},
    async selfieCheck() { return true; },
    allowContacts(allow) { patch({ contactsAllowed: allow }); },
    async resetDemo() { await account.signOut(); },
  },
  profile: {
    updateDraft(p) { patch((s) => ({ draft: { ...s.draft, ...p } })); },
    setDealBreakers() {},
    setDealPrefs(p) {
      patch((s) => ({ draft: { ...s.draft, dealPrefs: p } }));
      quiet(api('PATCH', '/me', { dealPrefs: p }));
    },
    setExtras(e) {
      const clean = cleanExtras(e);
      patch((s) => ({ draft: { ...s.draft, extras: clean }, you: s.you ? { ...s.you, extras: clean } : s.you }));
      quiet(api('PATCH', '/me', { extras: clean }).then(() => sync()));
    },
    commitDraft() {
      const d = get().draft;
      const existing = get().you;
      const you: Person = {
        id: 'you', firstName: d.firstName.trim(), age: existing?.age ?? 0, city: d.city, gender: d.gender ?? 'woman', wantsToMeet: d.wantsToMeet ?? 'everyone',
        photos: existing?.photos ?? [], blurb: existing?.blurb ?? '', dealBreakers: {}, extras: existing?.extras ?? {}, shareableCardOn: existing?.shareableCardOn ?? true,
      };
      patch({ you });
      // Before sign-in there is no account to save to: everything is saved straight after it.
      if (get().token) quiet(api('PATCH', '/me', { firstName: you.firstName, city: you.city, gender: you.gender, wantsToMeet: you.wantsToMeet }).then(() => sync()));
      return you;
    },
    setBlurb(text) {
      patch((s) => ({ you: s.you ? { ...s.you, blurb: text } : s.you }));
      quiet(api('PATCH', '/me', { blurb: text }));
    },
    setShareableCard(on) {
      patch((s) => ({ you: s.you ? { ...s.you, shareableCardOn: on } : s.you }));
      quiet(api('PATCH', '/me', { openToSuggestions: on }));
    },
    getPerson(id) { return id === 'you' ? get().you ?? undefined : get().people[id]; },
  },
  vouch: {
    async ask() {},
    receiveReplies() { quiet(sync()); },
    approve(id) {
      patch((s) => ({ vouches: s.vouches.map((v) => (v.id === id ? { ...v, status: 'approved' } : v)) }));
      quiet(api('PATCH', `/endorsements/${id}`, { status: 'approved' }));
    },
    decline(id) {
      patch((s) => ({ vouches: s.vouches.map((v) => (v.id === id ? { ...v, status: 'declined' } : v)) }));
      quiet(api('PATCH', `/endorsements/${id}`, { status: 'declined' }));
    },
    askForChange() {},
    pin(id, pinned) {
      patch((s) => ({ vouches: s.vouches.map((v) => (v.id === id ? { ...v, pinned } : v)) }));
      quiet(api('PATCH', `/endorsements/${id}`, { pinned }));
    },
    vouchForFriend(input) { return { id: 'pending', firstName: input.firstName, howTheyKnow: input.howTheyKnow, line: input.line, status: 'invited', picks: input.picks }; },
    acceptInvite() {},
    answerPairing() {},
    vouchesFor(personId) { return this.pinnedFor(personId); },
    pinnedFor(personId) {
      if (personId === 'you') return get().vouches.filter((v) => v.status === 'approved');
      return (get().lines[personId] ?? []).map((l, n) => ({ id: `${personId}-${n}`, aboutPersonId: personId, matchmakerFirstName: l.by, howTheyKnow: l.how, line: l.line, status: 'approved' as const, pinned: false }));
    },
  },
  intros: {
    sync() { quiet(sync()); return get().intros; },
    async sayHi(introId) {
      const out = await api<{ matched: boolean; matchId: string | null }>('POST', `/intros/${introId}/decision`, { decision: 'yes' });
      await sync();
      return { match: out.matched && out.matchId ? get().matches.find((m) => m.id === out.matchId) ?? { id: out.matchId, introId, tellMatchmakerA: false, tellMatchmakerB: false } : null };
    },
    decline(introId) {
      patch((s) => ({ intros: s.intros.map((i) => (i.id === introId ? { ...i, status: 'declined' } : i)) }));
      quiet(api('POST', `/intros/${introId}/decision`, { decision: 'no' }).then(() => sync()));
    },
    tellMatchmaker(matchId, tell) {
      patch((s) => ({ matches: s.matches.map((m) => (m.id === matchId ? { ...m, tellMatchmakerA: tell } : m)) }));
      quiet(api('POST', `/matches/${matchId}/tell-friend`, { tell }));
    },
  },
  chat: {
    async send(matchId, text) {
      await api('POST', `/matches/${matchId}/messages`, { text });
      await loadMessages(matchId);
    },
    async sendMedia() {},
    heart(messageId) {
      patch((s) => ({ messages: s.messages.map((m) => (m.id === messageId ? { ...m, hearted: !m.hearted } : m)) }));
      quiet(api('POST', `/messages/${messageId}/heart`, {}));
    },
    setReadReceipts(on) {
      patch({ readReceipts: on });
      quiet(api('PATCH', '/me', { readReceipts: on }));
    },
    block(matchId, reason) {
      const introId = introOf(matchId);
      patch((s) => ({ blocked: [...(s.blocked ?? []), matchId] }));
      if (introId) quiet((reason ? api('POST', `/intros/${introId}/report`, { reason }) : api('POST', `/intros/${introId}/block`, {})).then(() => sync()));
    },
    async open(matchId) { await loadMessages(matchId); },
    planDate(plan) { patch((s) => ({ plans: [...s.plans.filter((p) => p.matchId !== plan.matchId), plan] })); },
    feedback(matchId, answer) { patch((s) => ({ feedback: { ...s.feedback, [matchId]: answer } })); },
  },
  billing: {
    async pay() {
      const out = await api<{ url?: string | null; alreadyPaid?: boolean }>('POST', '/me/checkout', {});
      await sync();
      return { ...get().membership, checkoutUrl: out.url ?? null };
    },
    notNow() { return get().membership; },
  },
  ai: {
    consent() {},
    drafts() { return { warm: '', funny: '', straight: '' }; },
  },
};

// Report or block someone from their profile, before any chat exists.
export function reportIntro(introId: string, reason?: string) {
  patch((s) => ({ intros: s.intros.filter((i) => i.id !== introId) }));
  quiet((reason ? api('POST', `/intros/${introId}/report`, { reason }) : api('POST', `/intros/${introId}/block`, {})).then(() => sync()));
}
