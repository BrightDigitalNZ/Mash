# Nudge server

The part of Nudge that holds real people's information and decides who may see what.
The app in the folder above talks to it when it is built with `EXPO_PUBLIC_API_URL` set.

## What it does

- Sign-in by phone number and a texted code. Adults only.
- Invitation links that carry only a random code, work once, last 14 days and can be cancelled.
- A friend's line about a single, hidden until the single keeps it.
- Passing a request on. A friend with nobody in mind can hand it to one of their own friends, who invites people without ever seeing the single's profile. The introduction then names both of them.
- Introductions. The person a friend thought of answers first. The single is shown them only after a yes, so a "no" is never visible.
- One free introduction. For the rest, no name and no photo leave the server until the membership is recorded as paid.
- Chat with hearts, read receipts that need both people to have them on, and an automatic hold on messages that ask for money or are explicit.
- Report, block and unmatch. A report keeps a copy of what was reported.
- A copy of your information, and deletion that clears the live system at once.
- The team page at `/staff`: numbers, pairs to check, reports, people, payments and refunds, photos, feedback, and a log of every look.

The rules about who sees what are in one file, `src/rules.ts`.

## Run it on your own machine

You need Node 20 or later and PostgreSQL 16.

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

It brings the database up to date and listens on port 8787. Then build the app against it, from the folder above:

```bash
EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
```

## Tests

```bash
npm test
```

27 tests run against a real database (`nudge_test`). Each calls the server the way the app does, including with someone else's sign-in and with none. They cover: signed-out access, under-18 refusal, the full path from ask to chat, the invisible "no", the locked introduction, links that end, review by a person, passing a request on, block, report, the team page, permissions, read receipts, the automatic hold, unmatch, photos, deletion, refunds, request limits, closed-test sign-in and joining the team.

`../e2e/three-people.mjs` walks three accounts through the whole journey in real browsers: 36 checks.

## Where it runs now

On Vercel, as the project `nudge-api`, set to the Sydney region. The database is Neon Postgres, named `nudge-db`, on Neon's free plan, in Sydney. It was added through Vercel's marketplace, so its connection settings arrive in the project automatically. `api/index.ts` is the entry point and `vercel.json` sends every address to it. The database is brought up to date the first time a copy of the server wakes. Settings live in the project's environment variables, never in this repository.

Closed testing: `TEST_ACCESS_KEY` is set and no text provider is connected. Someone who types that code on the sign-in screen is shown their sign-in code. Anyone without it cannot sign in. The code is accepted however it is typed: capitals, commas and extra spaces are ignored. An app address ending in `#t=the-code-with-dashes` saves the code on that phone, and every link a tester shares carries it, so the people they invite are never asked. Testers who hold the code could sign in as each other's number, so keep the group small and remove the setting when texts are switched on.

## Making someone part of the team

The simple way: open `/staff`, sign in, and give the team passphrase. That account joins the team.

The other way, with access to the database:


They sign in to the app once, then:

```bash
npm run make-staff -- +64211234567
```

They can then use `/staff` with their phone code and the team passphrase (`STAFF_KEY`).

## Before real people use it

These need accounts or decisions only the founders can make. None is done.

| Needed | Why | Setting |
|---|---|---|
| Check the database plan before the pilot | The free plan is for testing. Confirm backups and limits before real members join | Neon, in the Vercel dashboard |
| A text message provider (Twilio is wired in) | Nobody can sign in without a code | `TWILIO_*` |
| `STAFF_KEY` and `PHOTO_SECRET`, long and random | The team's second step, and photo addresses | same names |
| `DEV_CODES=0` | Otherwise anyone can read sign-in codes | `DEV_CODES` |
| Remove `TEST_ACCESS_KEY` once texts work | It is for closed testing only | `TEST_ACCESS_KEY` |
| A place for report alerts | Reports must reach a person within a minute | `STAFF_ALERT_WEBHOOK` |
| In-app purchase for iPhone and Android | Both stores require their own payment for a membership | not built |
| A photo and message checking service | The built-in check is a short word list | `src/outside.ts` |
| A file store for photos | Photos sit in the database for now, which is fine for a pilot of about 100 people | `photo_blobs` |

## Not built yet

- Suggesting someone to a friend after a pass.
- Voice and photo messages, and video on profiles.
- Push notifications.
- Resizing photos on upload.
