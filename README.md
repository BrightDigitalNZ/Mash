# Crux prototype

A clickable prototype of Crux, a dating app where every member is introduced by a friend. Built from the brief of 30 November 2026 ("Crux prototype: brief for Claude Code"). Demo data only. No backend, no accounts, nothing leaves the device.

Tagline: **Introduced. Not swiped.**

## What it is

- One Expo codebase (React Native, TypeScript, Expo Router, SDK 58) that runs on iOS, Android and the web.
- The web export is what gets emailed to friends. It is a single static page with client-side routing, so it works on any static host. On desktop widths the app sits inside a centred phone frame.
- The journey from the brief, simplified on 30 November 2026 at the founders' direction (see "Changes from the brief" below): welcome, an example intro, a four-step sign-up, intros to date (I1 to I8), the friend's side (M1 to M5), four tabs and the end card.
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

Writes `dist/`. `scripts/postbuild-web.mjs` moves library assets out of any `node_modules` folder (static hosts do not upload folders with that name, which once left the live site without its font), checks the six font files are in the build, adds `robots.txt`, writes `<meta name="robots" content="noindex">` into `index.html`, and lists any URL found in the bundle so you can confirm nothing is fetched from a third party. `vercel.json` adds an `X-Robots-Tag` header and rewrites every path to `index.html` so links such as `/introduce` and `/invite` open directly.

The prototype is live at https://crux-prototype-eta.vercel.app, in the Vercel project `crux-prototype`. To redeploy, build and then run `npx vercel deploy --prod` from a folder holding the contents of `dist/` plus `vercel.json`, or import the repository in Vercel (framework: Other); `vercel.json` already sets the build command and output directory.

## Changing the config

`config.ts` at the repository root holds every value the founders may want to change:

| Value | Default | What |
| --- | --- | --- |
| `MIN_VOUCHES` | 2 | Friends' lines the single must keep before their profile is live |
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
  index.tsx             Welcome: opening film, one-line description, two doors
  signup/example.tsx    What you get: one made-up example intro, face blurred. No real members
  signup/about.tsx      The basics: first name, I'm a, I'd like to meet
  signup/friends.tsx    Get introduced: ask as many friends as you like, keep or hide each line
  signup/blurb.tsx      How we'd introduce you: the AI-drafted blurb to approve
  signup/profile.tsx    Edit profile (from the Me tab), with deal-breakers and extras behind it
  (tabs)/               intros (I1), matchmaker (M3, the "Friends" tab), chats, me
  intro/[id]/           I2 full profile, I3 pass on
  membership.tsx        I4, shown before names and faces are revealed
  match/[id].tsx        I5
  chat/[id].tsx         I6
  plan/[id].tsx         I7
  feedback/[id].tsx     I8
  end.tsx               end card
  introduce.tsx         M1 introduce a friend (the share link opens this; /vouch redirects here)
  invite.tsx            M2 what your friend sees (the invite link opens this)
  pairing.tsx           M4
  worked.tsx            M5
config.ts               the values above
src/theme/              brand tokens, dark and light schemes, type scale
src/lib/copy.ts         all on-screen copy
src/lib/blurb.ts        the templated "AI" blurb in three tones
src/lib/share.ts        share sheet (native Share, Web Share API, clipboard fallback)
src/data/demo.ts        singles, friends, their lines, intro picking, chat scripts
src/data/photos.ts      generated photo registry
src/services/           typed interfaces and the mock implementation
src/store/              the persisted Zustand store
src/components/         ui.tsx (component kit), IntroPager.tsx (intro cards and the example card), HeroVideo
scripts/                gen-photos.mjs, postbuild-web.mjs
public/robots.txt       disallows everything
```

## Wording

The word "vouch" is not used on screen. A friend **introduces** you, and what they write is their **line** about you. The pill on every card reads "Introduced by Priya". In the code the data type is still `Vouch` and the service is still `vouch`, matching the brief's data model; only the on-screen words changed. All copy is in `src/lib/copy.ts`.

## Changes from the brief

Made on 30 November 2026 after the founders tried the first version and found the flow confusing.

- **Curated, never public.** Nobody on Crux is shown to anyone before an introduction. The screen after "I'm single" shows one made-up example of an intro, labelled "Example" with the face blurred, and three plain lines about how it works. Real people appear only as the tester's intros, after friends have introduced the tester.
- **Sign-up is four short screens, not nine.** Example, the basics (first name, I'm a, I'd like to meet), get introduced, and the blurb. The simulated phone number and selfie screens (S1, S2) are one line of text. Deal-breakers and extras (S3a, S3b) moved behind Edit profile on the Me tab. Asking friends and approving what they wrote (S4, S5) are one screen with Keep and Hide. The blurb (S6) shows one draft with "Try another" and "Edit". The "You're live" screen (S7) is gone; the tester lands on their intros.
- **No cap on friends.** The tester can ask as many friends as they like. `MIN_VOUCHES` (two) is only the minimum needed to start, and every kept line shows on their profile.
- **Join before names and faces.** The brief asked for payment at the first "Say hi", with the first intros free to view. The founders changed this: a single could read a name and the friend's name, then ask that friend for the intro directly and skip the fee. Now, until the tester joins, each intro shows only the friend's line, the age and the city. The name, the face and the name of the friend who wrote the line stay hidden, the full profile cannot be opened, and "See who they are" leads to the membership screen. After joining, say hi and not for me are free.
- **Photos are optional.** The tester is shown by their initial until they pick demo photos in Edit profile.
- **A full week for everyone.** If too few demo people fit both ways, the week is filled with people who match what the tester asked for.
- **Still true:** the single approves everything, yes and no are buttons, nothing leaves the device.

## How the demo behaves

- Asking a demo friend (Tom, Priya, Sam, Jess) makes their line arrive after two seconds. The tester keeps or hides each one. Two kept lines are enough to continue; more is fine.
- The blurb is built from templates in `src/lib/blurb.ts` using the kept lines and first name.
- Intros respect the tester's "I'd like to meet" and the other person's. The last intro of the week arrives through a second hop, labelled with the friend who wrote the line (for example "Introduced by Jess, a friend of Priya").
- Intros arrive locked: the friend's line, no name, no face. "See who they are" opens membership (I4). "Pay" records the tap, shows "This is a prototype. No payment was taken." and reveals the intros. "Not now" records the tap and goes back to the locked cards.
- Every intro in the demo matches when the tester says hi, so the match, chat, plan and feedback screens can be reached from any card.
- Chat replies are scripted per person with a short delay.
- The end card appears after I8, or after ten minutes of use, once.
- Introducing a friend shows the tester what the friend receives (M2 as a preview), then the Friends tab (M3). A pairing card (M4) appears there, and agreeing leads to M5.
- Opening `/invite` directly plays the real M2: Priya's line is waiting for the tester to keep or hide.

## Simulated here, needed in the real app

- Phone number sign-in with an SMS code, and age verification.
- Selfie liveness check against profile photos, with deletion after the check.
- Photo upload from the device, with moderation.
- Real introduction links and invites: a line written by a friend has to reach the right single's account.
- Keeping, hiding, pinning and "ask for a change" as a real exchange between the two people.
- AI blurb generation from friends' lines and photos, with the consent recorded.
- Intro selection: who gets introduced to whom, weekly, respecting preferences, mutual friends and the second-hop chain.
- Matching: both sides saying hi, and the "tell the matchmaker" double consent.
- Payment: one A$99 purchase through the app stores, with receipts and refunds.
- Chat between two devices, with moderation, block and report.
- Date planning and the "share plan with a friend" safety feature.
- Post-date check-in and what, if anything, the matchmaker learns.
- Friends tab: live status of each friend introduced, the pairing suggestion and "your intro worked".
- Shareable cards and passing an intro on to a friend.
- Push notifications for new intros, friends' lines and messages.
- Account deletion, data export and the privacy policy.

## Suggestions not in the brief

Listed only. None are built.

- A "why this intro" line under the "Introduced by" pill, naming the mutual friend count and the preference that matched.
- Let a friend write a second line later ("an update from Priya").
- A short voice note from the friend in place of the written line.
- A weekly "intros arrive Monday" countdown on an empty I1.
- A single "pause" switch on the Me tab, since the membership copy promises it.
- A one-tap "thank your friend" after a good date.
