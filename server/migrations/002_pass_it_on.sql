-- A friend with nobody in mind can pass the request to one of their own friends.
-- That second friend does not know the single, so they write nothing: they only invite
-- people. The introduction then shows both names, so there is always a name to trust.

alter table invitations drop constraint invitations_kind_check;
alter table invitations add constraint invitations_kind_check check (kind in ('ask', 'join', 'meet', 'pass'));

-- Someone who was passed a request and may invite people on that line's behalf.
create table helpers (
  endorsement_id uuid not null references endorsements(id) on delete cascade,
  person_id      uuid not null references people(id) on delete cascade,
  via_person     uuid references people(id) on delete set null,
  created_at     timestamptz not null default now(),
  primary key (endorsement_id, person_id)
);

-- When the person who invited is not the friend who wrote the line, the friend is kept too.
alter table introductions add column via_friend uuid references people(id) on delete set null;
