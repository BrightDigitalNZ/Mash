-- Nudge: first schema.
-- Every column here holds something the service needs to run. The inventory of what each
-- one is for, who can see it and when it is deleted is in server/DATA.md. Keep the two in step.

create extension if not exists pgcrypto;

-- A person with an account: a single, a friend who introduces people, or both.
create table people (
  id                  uuid primary key default gen_random_uuid(),
  phone               text unique,                       -- E.164. Cleared when the account is deleted.
  first_name          text not null default '',
  date_of_birth       date,                              -- Adults only. Never shown; only the age is.
  city                text not null default '',
  gender              text check (gender in ('woman', 'man', 'non-binary')),
  wants_to_meet       text check (wants_to_meet in ('women', 'men', 'everyone')),
  is_single           boolean not null default false,    -- false for someone who only introduces friends
  blurb               text not null default '',
  extras              jsonb not null default '{}',       -- optional answers: job, height, prompts, interests
  deal_prefs          jsonb not null default '{}',       -- what they will accept in someone else
  open_to_suggestions boolean not null default true,     -- may be suggested to a friend of someone who passed
  read_receipts       boolean not null default true,
  membership          text not null default 'free' check (membership in ('free', 'paid')),
  paid_at             timestamptz,
  status              text not null default 'active' check (status in ('active', 'paused', 'suspended', 'deleted')),
  role                text not null default 'member' check (role in ('member', 'staff')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  deleted_at          timestamptz
);

-- Sign-in codes sent by text message. Only a hash is kept.
create table login_codes (
  phone       text primary key,
  code_hash   text not null,
  attempts    int not null default 0,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

-- A signed-in device. Only a hash of the token is kept.
create table sessions (
  token_hash   text primary key,
  person_id    uuid not null references people(id) on delete cascade,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at   timestamptz not null
);
create index sessions_person on sessions(person_id);

-- Each permission is its own record, with the wording the person saw and both times.
create table consents (
  id              uuid primary key default gen_random_uuid(),
  person_id       uuid not null references people(id) on delete cascade,
  purpose         text not null,       -- e.g. 'matching', 'sensitive_information', 'photos'
  wording_version text not null,
  given_at        timestamptz not null default now(),
  withdrawn_at    timestamptz
);
create index consents_person on consents(person_id, purpose);

-- Profile photos and short videos. The bytes live in the store named by storage_key.
create table photos (
  id          uuid primary key default gen_random_uuid(),
  person_id   uuid not null references people(id) on delete cascade,
  storage_key text not null,
  content_type text not null,
  position    int not null default 0,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now()
);
create index photos_person on photos(person_id, position);

-- Where photo bytes are kept until an outside file store is connected.
create table photo_blobs (
  storage_key text primary key,
  bytes       bytea not null
);

-- A friend's line about a single. Nothing shows on a profile until the single keeps it.
create table endorsements (
  id            uuid primary key default gen_random_uuid(),
  about_person  uuid references people(id) on delete cascade,  -- empty until an invited single joins
  by_person     uuid not null references people(id) on delete cascade,
  how_they_know text not null default '',
  line          text not null check (char_length(line) between 10 and 150),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  pinned        boolean not null default false,
  created_at    timestamptz not null default now(),
  decided_at    timestamptz
);
create index endorsements_about on endorsements(about_person);
create index endorsements_by on endorsements(by_person);

-- One invitation link. The link carries only the code, and only a hash of it is stored.
--   ask:  a single asks a friend to write a line and introduce them
--   join: a friend has written a line about a single who is not on Nudge yet
--   meet: a friend invites someone they know to meet a single
create table invitations (
  id             uuid primary key default gen_random_uuid(),
  code_hash      text not null unique,
  kind           text not null check (kind in ('ask', 'join', 'meet')),
  from_person    uuid not null references people(id) on delete cascade,
  about_person   uuid references people(id) on delete cascade,
  endorsement_id uuid references endorsements(id) on delete cascade,
  why            text,                                   -- meet: the friend's reason for the pair
  created_at     timestamptz not null default now(),
  expires_at     timestamptz not null,
  opened_at      timestamptz,
  used_at        timestamptz,
  used_by        uuid references people(id) on delete set null,
  cancelled_at   timestamptz
);
create index invitations_from on invitations(from_person);

-- Two people who might meet, suggested by a friend. Each side answers in private.
-- a is the single who asked their friends. b is the person the friend thought of.
-- b is asked first. a is only shown b once b has said yes, so a "no" is never visible.
create table introductions (
  id            uuid primary key default gen_random_uuid(),
  a_person      uuid not null references people(id) on delete cascade,
  b_person      uuid not null references people(id) on delete cascade,
  via_person    uuid references people(id) on delete set null,
  invitation_id uuid references invitations(id) on delete set null,
  why           text,
  review        text not null default 'pending' check (review in ('pending', 'approved', 'rejected')),
  a_decision    text check (a_decision in ('yes', 'no')),
  b_decision    text check (b_decision in ('yes', 'no')),
  a_decided_at  timestamptz,
  b_decided_at  timestamptz,
  a_shown_at    timestamptz,
  b_shown_at    timestamptz,
  created_at    timestamptz not null default now(),
  check (a_person <> b_person),
  unique (a_person, b_person)
);
create index introductions_a on introductions(a_person);
create index introductions_b on introductions(b_person);

-- Both said yes. A chat opens.
create table matches (
  id              uuid primary key default gen_random_uuid(),
  introduction_id uuid not null unique references introductions(id) on delete cascade,
  tell_friend_a   boolean not null default false,   -- each side agrees separately to tell the friend
  tell_friend_b   boolean not null default false,
  created_at      timestamptz not null default now(),
  ended_at        timestamptz,
  ended_by        uuid references people(id) on delete set null
);

create table messages (
  id          uuid primary key default gen_random_uuid(),
  match_id    uuid not null references matches(id) on delete cascade,
  from_person uuid not null references people(id) on delete cascade,
  kind        text not null default 'text' check (kind in ('text', 'voice', 'photo')),
  body        text not null default '',
  media_key   text,
  hearted     boolean not null default false,       -- hearted by the person who received it
  held        boolean not null default false,       -- stopped by the automatic check, not delivered
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index messages_match on messages(match_id, created_at);

-- Blocking is immediate and works in both directions.
create table blocks (
  blocker    uuid not null references people(id) on delete cascade,
  blocked    uuid not null references people(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

-- A report opens a case and keeps a copy of what was reported, so the case survives a deletion.
create table reports (
  id          uuid primary key default gen_random_uuid(),
  reporter    uuid references people(id) on delete set null,
  reported    uuid references people(id) on delete set null,
  reason      text not null,
  context     jsonb not null default '{}',
  urgent      boolean not null default false,
  status      text not null default 'open' check (status in ('open', 'answered', 'closed')),
  created_at  timestamptz not null default now(),
  answered_at timestamptz,
  answered_by uuid references people(id) on delete set null,
  notes       text not null default ''
);
create index reports_status on reports(status, created_at);

create table payments (
  id            uuid primary key default gen_random_uuid(),
  person_id     uuid references people(id) on delete set null,
  amount_cents  int not null,
  currency      text not null,
  provider      text not null,              -- 'manual', 'app_store', 'play_store', 'stripe'
  provider_ref  text,
  status        text not null default 'paid' check (status in ('paid', 'refunded')),
  paid_at       timestamptz not null default now(),
  refunded_at   timestamptz,
  refund_reason text
);
create index payments_person on payments(person_id);

-- What members tell the team from inside the app.
create table feedback (
  id         uuid primary key default gen_random_uuid(),
  person_id  uuid references people(id) on delete set null,
  body       text not null,
  created_at timestamptz not null default now()
);

-- Every time a member of staff looks at a profile, a chat or a report, with their reason.
create table staff_audit (
  id           uuid primary key default gen_random_uuid(),
  staff_id     uuid references people(id) on delete set null,
  action       text not null,
  subject_type text not null,
  subject_id   text,
  reason       text not null default '',
  created_at   timestamptz not null default now()
);

-- Counts for the pilot's measures. No names, lines or messages are ever written here.
create table events (
  id         bigserial primary key,
  person_id  uuid references people(id) on delete set null,
  kind       text not null,
  ref        uuid,
  created_at timestamptz not null default now()
);
create index events_kind on events(kind, created_at);
