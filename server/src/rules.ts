// Who may see what. Every route that returns something about another person goes through
// this file, so the rules are written once and tested once.
//
// The rules, in plain words:
//   1. Two people are only ever connected by an introduction a friend made.
//   2. The person the friend thought of (b) is asked first. The single who asked their
//      friends (a) is shown b only after b has said yes. So a "no" is never visible.
//   3. A single who has not paid sees one introduction in full: their first. For the rest
//      the server sends no name and no photo, only what a friend said and who it came through.
//   4. A block hides each person from the other, at once, everywhere.
//   5. Someone who has withdrawn their permission for matching is shown to nobody.
import { config } from './config.js';
import { type Db, one, pool, q } from './db.js';
import { ageOn, signPhoto } from './util.js';

export type PersonRow = {
  id: string; phone: string | null; first_name: string; date_of_birth: string | null; age_range: string | null; city: string;
  gender: 'woman' | 'man' | 'non-binary' | null; wants_to_meet: 'women' | 'men' | 'everyone' | null;
  is_single: boolean; blurb: string; extras: Record<string, unknown>; deal_prefs: Record<string, string[]>;
  open_to_suggestions: boolean; read_receipts: boolean; membership: 'free' | 'paid'; paid_at: Date | null;
  status: 'active' | 'paused' | 'suspended' | 'deleted'; role: 'member' | 'staff'; created_at: Date;
};
export type IntroRow = {
  id: string; a_person: string; b_person: string; via_person: string | null; via_friend: string | null; why: string | null;
  review: 'pending' | 'approved' | 'rejected'; a_decision: 'yes' | 'no' | null; b_decision: 'yes' | 'no' | null;
  a_decided_at: Date | null; b_decided_at: Date | null; created_at: Date;
};

// An age range, or a date of birth from an account made before ranges replaced it.
export const profileComplete = (p: PersonRow) => p.first_name.trim().length > 0 && !!p.gender && !!p.wants_to_meet && (!!p.age_range || !!p.date_of_birth);

// Does each person fit what the other said they want to meet?
export function wants(viewer: PersonRow, other: PersonRow): boolean {
  if (viewer.wants_to_meet === 'everyone') return true;
  if (viewer.wants_to_meet === 'women') return other.gender === 'woman';
  if (viewer.wants_to_meet === 'men') return other.gender === 'man';
  return false;
}
export const fits = (a: PersonRow, b: PersonRow) => wants(a, b) && wants(b, a);

export async function hasConsent(personId: string, purpose: string, db: Db = pool): Promise<boolean> {
  return !!(await one('select 1 from consents where person_id = $1 and purpose = $2 and withdrawn_at is null limit 1', [personId, purpose], db));
}
export async function blockedBetween(x: string, y: string, db: Db = pool): Promise<boolean> {
  return !!(await one('select 1 from blocks where (blocker = $1 and blocked = $2) or (blocker = $2 and blocked = $1) limit 1', [x, y], db));
}

// Can this person be shown to anyone at all right now?
export async function showable(p: PersonRow | undefined, db: Db = pool): Promise<boolean> {
  return !!p && p.status === 'active' && p.is_single && profileComplete(p) && (await hasConsent(p.id, 'matching', db));
}

export type Side = 'a' | 'b';
export const sideOf = (intro: IntroRow, viewerId: string): Side | null => (intro.a_person === viewerId ? 'a' : intro.b_person === viewerId ? 'b' : null);

// The single's free introduction: the first one where the other person said yes.
export async function freeIntroId(aPersonId: string, db: Db = pool): Promise<string | null> {
  const row = await one<{ id: string }>(
    `select id from introductions where a_person = $1 and review = 'approved' and b_decision = 'yes' order by b_decided_at asc, id asc limit 1`,
    [aPersonId], db,
  );
  return row?.id ?? null;
}

export type Access = { visible: boolean; full: boolean; side: Side | null };

// The one question every introduction route asks first.
export async function access(intro: IntroRow, viewer: PersonRow, db: Db = pool): Promise<Access> {
  const side = sideOf(intro, viewer.id);
  const none = { visible: false, full: false, side };
  if (!side || intro.review !== 'approved') return none;
  const otherId = side === 'a' ? intro.b_person : intro.a_person;
  const other = await one<PersonRow>('select * from people where id = $1', [otherId], db);
  if (!(await showable(other, db)) || !(await showable(viewer, db))) return none;
  if (await blockedBetween(viewer.id, otherId, db)) return none;
  if (side === 'b') {
    // The person who was thought of sees the single straight away, and in full.
    return { visible: intro.b_decision !== 'no', full: true, side };
  }
  // The single sees someone only once that someone has said yes.
  if (intro.b_decision !== 'yes' || intro.a_decision === 'no') return none;
  const full = viewer.membership === 'paid' || (await freeIntroId(viewer.id, db)) === intro.id;
  return { visible: true, full, side };
}

// What is shown as someone's age: their range, written with a dash, such as "26–30".
export const AGE_RANGES = ['18-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51-55', '56-60', '61-65', '66-70', '71+'] as const;
export const age = (p: PersonRow): string | number | null => (p.age_range ? p.age_range.replace('-', '–') : p.date_of_birth ? ageOn(p.date_of_birth) : null);

// What one person's profile looks like to someone entitled to see it.
export const photoUrl = (photoId: string, viewerId: string) => signPhoto(config.photoSecret, photoId, viewerId);

export async function card(other: PersonRow, viewerId: string, db: Db = pool) {
  const lines = await q<{ first_name: string; how_they_know: string; line: string; pinned: boolean }>(
    `select p.first_name, e.how_they_know, e.line, e.pinned from endorsements e join people p on p.id = e.by_person
     where e.about_person = $1 and e.status = 'approved' order by e.pinned desc, e.created_at asc`, [other.id], db,
  );
  const photos = await q<{ id: string }>(`select id from photos where person_id = $1 and status = 'approved' order by position, created_at`, [other.id], db);
  return {
    firstName: other.first_name,
    age: age(other),
    city: other.city,
    gender: other.gender,
    blurb: other.blurb,
    extras: other.extras,
    photos: photos.map((p) => photoUrl(p.id, viewerId)),
    lines: lines.map((l) => ({ by: l.first_name, howTheyKnow: l.how_they_know, line: l.line, pinned: l.pinned })),
  };
}

export const reviewFor = (a: PersonRow, b: PersonRow): 'approved' | 'pending' => (config.autoApprove && fits(a, b) ? 'approved' : 'pending');
