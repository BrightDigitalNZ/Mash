# Crux prototype

A clickable prototype of Crux, a dating app where every member is vouched for by a friend. Built from the brief of 30 November 2026 ("Crux prototype: brief for Claude Code"). Demo data only. No backend, no accounts, nothing leaves the device.

Tagline: **Vouched for. Not swiped.**

## What it is

- One Expo codebase (React Native, TypeScript, Expo Router, SDK 58) that runs on iOS, Android and the web.
- The web export is what gets emailed to friends. It is a single static page with client-side routing, so it works on any static host. On desktop widths the app sits inside a centred phone frame.
- Every screen from the brief's 18-screen journey: welcome (S0), Door 1 (S1 to S7), Door 2 (M1 to M5), intros to date (I1 to I8), the tab bar, the Me tab and the end card.
- All state lives in one store persisted to device storage (AsyncStorage on native, localStorage on web). "Reset demo" on the Me tab clears it.

## The survey

The validation survey is a separate small site in `survey/`, live at https://crux-survey.vercel.app. It writes answers to a Google Sheet. `survey/README.md` explains how it works and how the sheet is connected. `SURVEY_URL` in `config.ts` points the prototype's end card and Me tab at it.

## Running it

```bash
npm install
npm run web          # browser, dev server
npm run ios          # Expo Go or a simulator
npm run android
```

Checks:

```bash
npm run typecheck
npm run lint
```

## Building the web export

```bash
npm run build:web
```

Writes `dist/`. `scripts/postbuild-web.mjs` moves library assets out of any `node_modules` folder (static hosts do not upload folders with that name, which once left the live site without its font), checks the six font files are in the build, adds `robots.txt`, writes `<meta name="robots" content="noindex">` into `index.html`, and lists any URL found in the bundle so you can confirm nothing is fetched from a third party. `vercel.json` adds an `X-Robots-Tag` header and rewrites every path to `index.html` so links such as `/vouch` and `/invite` open directly.

The prototype is live at https://crux-prototype-eta.vercel.app, in the Vercel project `crux-prototype`. To redeploy, build and then run `npx vercel deploy --prod` from a folder holding the contents of `dist/` plus `vercel.json`, or import the repository in Vercel (framework: Other); `vercel.json` already sets the build command and output directory.

## Changing the config

`config.ts` at the repository root holds every value the founders may want to change:

| Value | Default | What |
| --- | --- | --- |
| `MIN_VOUCHES` | 2 | Approved vouches needed before a profile is live |
| `PRICE_LABEL` | A$99 | Membership price shown on I4 |
| `PRICE_PER_WEEK_LABEL` | A$1.90 | Weekly equivalent shown on I4 |
| `MEMBERSHIP_MONTHS` | 12 | Membership length |
| `INTROS_PER_WEEK` | 3 | Intros on I1 |
| `SURVEY_URL` | https://crux-survey.vercel.app | The survey. The end card and the Me tab link here |
| `PROTOTYPE_URL` | https://crux-prototype-eta.vercel.app | Public URL of the web build, used in the share sheet text |
| `END_CARD_AFTER_MINUTES` | 10 | When the end card appears on its own |

Brand colours and type are in `src/theme/index.ts`. Every line of copy is in `src/lib/copy.ts`. The typeface is loaded in one place, `app/_layout.tsx`, from the files in `assets/fonts/`.

The opening film on the welcome screen is `assets/video/intro.mp4` (H.264, 480 x 854, about 1.6 MB). It plays muted on a loop with a sound button. Replace the file to change it, and replace `assets/photos/hero.jpg` with its first frame, which shows before the film starts. The web version is `src/components/HeroVideo.web.tsx`; iOS and Android use `src/components/HeroVideo.tsx`.

## Photos

Photos live in `assets/photos/`. File names are the keys the demo data uses: `leo-1.jpg`, `mia-1.jpg`, `you-1.jpg` and so on. After adding or renaming files run:

```bash
node scripts/gen-photos.mjs
```

which regenerates `src/data/photos.ts`. A person's photos are `<name>-1`, `<name>-2`, `<name>-3`; the tester picks their own from `you-*`. `CREDITS.md` lists the source and licence of every image.

## Swapping a mock service for a real one

Screens never touch storage or data directly. They call the interfaces in `src/services/types.ts` through `services` from `src/services/index.ts`, and read state with the hooks exported there.

- `src/services/types.ts` defines `AuthService`, `ProfileService`, `VouchService`, `IntrosService`, `ChatService`, `BillingService` and `AiService`.
- `src/services/mock/index.ts` implements all seven against the local store in `src/store/index.ts`.
- To connect a backend, write an object that satisfies `Services` and export it as `services` in `src/services/index.ts`. Keep feeding the store (or replace the hooks) and the screens keep working.

The data types in `src/types/index.ts` match section 8 of the brief, including `Intro.purpose`, which is always `date` for now.

## Project layout

```
app/                    Expo Router screens
  index.tsx             S0 welcome
  signup/               S1 start, S2 selfie, S3 profile, S3a dealbreakers, S3b more, S4 vouches, S5 approve, S6 blurb, S7 live
  (tabs)/               intros (I1), matchmaker (M3, the "Vouch" tab), chats, me
  intro/[id]/           I2 full profile, I3 pass on
  membership.tsx        I4
  match/[id].tsx        I5
  chat/[id].tsx         I6
  plan/[id].tsx         I7
  feedback/[id].tsx     I8
  end.tsx               end card
  vouch.tsx             M1 vouch for a friend (the share link opens this)
  invite.tsx            M2 what your friend sees (the invite link opens this)
  pairing.tsx           M4
  worked.tsx            M5
config.ts               the values above
src/theme/              brand tokens, dark and light schemes, type scale
src/lib/copy.ts         all on-screen copy
src/lib/blurb.ts        the templated "AI" blurb in three tones
src/lib/share.ts        share sheet (native Share, Web Share API, clipboard fallback)
src/data/demo.ts        singles, matchmakers, vouches, intro picking, chat scripts
src/data/photos.ts      generated photo registry
src/services/           typed interfaces and the mock implementation
src/store/              the persisted Zustand store
src/components/ui.tsx   the component kit
scripts/                gen-photos.mjs, postbuild-web.mjs
public/robots.txt       disallows everything
```

## How the demo behaves

- S1 and S2 are simulated. No SMS, no camera, no permission prompt.
- Asking a demo friend to vouch (S4) makes their vouch arrive after two seconds. The tester's own vouches come from Tom and Priya, with Sam and Jess available too.
- The blurb (S6) is built from templates in `src/lib/blurb.ts` using the approved vouch lines, chips and first name. The consent line is shown once.
- Intros respect the tester's "who do you want to meet" and the other person's. Mia and Leo lead when they fit. The last intro of the week arrives through a second hop ("Vouched by Sam, a friend of Priya").
- "Say hi" opens membership (I4) the first time. "Pay" records the tap, shows "This is a prototype. No payment was taken." and continues as paid. "Not now" records the tap and goes back.
- Every intro in the demo matches when the tester says hi, so the match, chat, plan and feedback screens can be reached from any card.
- Chat replies are scripted per person with a short delay.
- The end card appears after I8, or after ten minutes of use, once.
- Door 2: vouching for a friend shows the tester what the friend receives (M2 as a preview), then the Vouch tab (M3). A pairing card (M4) appears there, and agreeing leads to M5.
- Opening `/invite` directly plays the real M2: Priya's vouch is waiting for approval after the tester builds their profile.

## Simulated here, needed in the real app

- Phone number sign-in with an SMS code, and age verification.
- Selfie liveness check against profile photos, with deletion after the check.
- Photo upload from the device, with moderation.
- Real vouch links and invites: a vouch written by a friend has to reach the right single's account.
- Vouch approval, pinning and "ask for a change" as a real conversation between the two people.
- AI blurb generation from vouches and photos, with the consent recorded.
- Intro selection: who gets introduced to whom, weekly, respecting preferences, mutual friends and the second-hop chain.
- Matching: both sides saying hi, and the "tell the matchmaker" double consent.
- Payment: one A$99 purchase through the app stores, with receipts and refunds.
- Chat between two devices, with moderation, block and report.
- Date planning and the "share plan with a friend" safety feature.
- Post-date check-in and what, if anything, the matchmaker learns.
- Matchmaker home: live status of each vouched friend, the pairing suggestion and "your vouch worked".
- Shareable cards and passing an intro on to a friend.
- Push notifications for new intros, vouches and messages.
- Account deletion, data export and the privacy policy.

## Suggestions not in the brief

Listed only. None are built.

- A "why this intro" line under the vouch pill, naming the mutual friend count and the preference that matched.
- Let a matchmaker write a second line later ("an update from Priya") without resubmitting the whole vouch.
- A short voice note from the matchmaker in place of the written vouch.
- A weekly "intros arrive Monday" countdown on an empty I1.
- A single "pause" switch on the Me tab, since the membership copy promises it.
- A one-tap "thank your matchmaker" after a good date.
