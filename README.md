# Crux prototype

A clickable prototype of Crux, a dating app where every member is introduced by a friend. Built from the brief of 30 November 2026 ("Crux prototype: brief for Claude Code"). Demo data only. No backend, no accounts, nothing leaves the device.

Tagline: **Introduced. Not swiped.**

## What it is

- One Expo codebase (React Native, TypeScript, Expo Router, SDK 58) that runs on iOS, Android and the web.
- The web export is what gets emailed to friends. It is a single static page with client-side routing, so it works on any static host. On desktop widths the app sits inside a centred phone frame.
- The journey from the brief, simplified on 30 November 2026 at the founders' direction (see "Changes from the brief" below): welcome, a hook, how it works, a short sign-up built around asking friends, intros to date (I1 to I8), the friend's side (M1 to M5), four tabs and the end card.
- All state lives in one store persisted to device storage (AsyncStorage on native, localStorage on web). "Reset demo" on the Me tab clears it.

## Two versions, two addresses

| | Address | What it is |
|---|---|---|
| Frozen | https://crux-prototype-eta.vercel.app | The clickable demo as reviewed on 11 December 2026. Commit `bbba287`. Nothing is published there any more. |
| Current | https://nudge-intros.vercel.app | The live app, in closed testing. Its server is at https://nudge-api-one.vercel.app. |

Both come from this one codebase. To see the frozen code: `git checkout bbba287`.

Closed testing means a tester code is needed to sign in, because text messages are not connected yet. The team page is at `/staff` on the server's address.

## Two ways to build it

**The demo.** Built as it always was, the app is a clickable prototype with made-up people. Nothing leaves the phone. This is what is published at the prototype address.

**The live app.** Built with `EXPO_PUBLIC_API_URL` pointing at the server in `server/`, the same screens run on real accounts: sign-in by phone code, real invitation links, friends' lines, introductions, chat, report and block, photo upload, and account deletion. There are no prototype banners and no "pretend" notes. One codebase makes the website, the iPhone app and the Android app.

```bash
EXPO_PUBLIC_API_URL=http://localhost:8787 npx expo start
```

- The server, its tests and what it needs before real people use it: `server/README.md`.
- Every piece of personal information held, and why: `server/DATA.md`.
- Two journeys that drive real browsers against a running server: `e2e/three-people.mjs` and `e2e/second-path.mjs`. `e2e/live-smoke.mjs` is a short check of the published app.
- Build settings for the stores: `app.config.js` and `eas.json`. The app's identity, `nz.co.brightdigital.nudge`, becomes permanent at the first store upload.

What the live app does not do yet: suggesting someone to a friend after a pass, voice and photo messages, video, date planning, push notifications, and payment inside the app.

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

Writes `dist/`. The web build is a single JavaScript file (`asyncRoutes` is off in `app.json`), so a page that is already open never needs a script that a later deploy has replaced. `scripts/postbuild-web.mjs` also adds a guard that reloads the page once if a script ever fails to load. It moves library assets out of any `node_modules` folder (static hosts do not upload folders with that name, which once left the live site without its font), checks the six font files are in the build, adds `robots.txt`, writes `<meta name="robots" content="noindex">` into `index.html`, and lists any URL found in the bundle so you can confirm nothing is fetched from a third party. `vercel.json` adds an `X-Robots-Tag` header and rewrites every path to `index.html` so links such as `/introduce` and `/invite` open directly.

The prototype is live at https://crux-prototype-eta.vercel.app, in the Vercel project `crux-prototype`. To redeploy, build and then run `npx vercel deploy --prod` from a folder holding the contents of `dist/` plus `vercel.json`, or import the repository in Vercel (framework: Other); `vercel.json` already sets the build command and output directory.

## Changing the config

`config.ts` at the repository root holds every value the founders may want to change:

| Value | Default | What |
| --- | --- | --- |
| `MIN_VOUCHES` | 2 | Friends' lines the single must keep before their profile is live |
| `APP_NAME` | Nudge | Name used in the legal pages |
| `LEGAL` | placeholders | Company name, address, contact email and privacy officer for the legal pages |
| `PRICE_LABEL` | $49 | Membership price shown on I4. No country letter: it is $49 in each local currency |
| `INTROS_PER_FRIEND` | 2 | Intros each replying friend brings in the demo. There is no weekly limit |
| `MIN_INTROS` | 3 | Fewest intros shown once two friends have replied |
| `SURVEY_URL` | https://crux-survey.vercel.app | The survey. The end card and the Me tab link here |
| `PROTOTYPE_URL` | https://crux-prototype-eta.vercel.app | Public URL of the web build, used in the share sheet text |

Brand colours and type are in `src/theme/index.ts`. Every line of copy is in `src/lib/copy.ts`. The typeface is loaded in one place, `app/_layout.tsx`, from the files in `assets/fonts/`.

The opening film on the welcome screen is `assets/video/intro.mp4` (H.264, 480 x 854, about 1.8 MB). It plays muted on a loop with a sound button, and only while the welcome screen is in front. Replace the file to change it, and replace `assets/photos/hero.jpg` with its first frame, which shows before the film starts. The web version is `src/components/HeroVideo.web.tsx`; iOS and Android use `src/components/HeroVideo.tsx`.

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
  signup/hook.tsx       The hook: three reasons to care, before anything is explained
  signup/example.tsx    How it works: three steps and one made-up example intro. No real members
  signup/about.tsx      The basics: first name, I'm a, I'd like to meet, and what the real checks are
  signup/friends.tsx    Ask your friends: simulated address book, a draft message per friend, your link
  signup/replies.tsx    Your friends came through: keep or hide each line, see how many people they introduced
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
  introduce.tsx         The friend's side: a line about the single, who they should meet (filtered to
                        who the single wants), then a message to each person from the friend's own
                        phone. A single's link opens it as /introduce?for=Name&g=..&w=..
  meet.tsx              The pick's side: someone a friend thinks they'd be great with. They make a
                        free profile first, then see the single and say yes or no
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

- **Curated, never public.** Nobody on Crux is shown to anyone before an introduction. Before sign-up the only card is one made-up example, labelled "Example" with the face blurred.
- **Hook first.** After "I'm single" comes one screen of benefits (no endless swiping, harder to ghost a friend of a friend, no monthly fee), then "how it works" in three steps. The simulated phone and selfie screens (S1, S2) are gone. A note about them on the basics screen confused testers, who expected a real code, so the prototype says nothing about verification.
- **Friends do two things.** Asking a friend asks for a line about you and for introductions to people they think you'd click with. The friend's side (`/introduce`) follows the same order: the line, then "who should they meet?".
- **Asking and hearing back are separate.** "Ask" opens an editable draft message to that friend. Nothing is sent in the prototype, and no reply appears on that screen. "Skip ahead to their replies" stands in for the wait, and the replies screen has Keep and Hide.
- **Simulated address book.** A mock permission prompt, then made-up contacts with people already on Crux listed first. Nothing is read from the device. The real app would use the phone's contacts permission.
- **No weekly limit, no cap on friends.** `INTROS_PER_WEEK` is gone. Each friend who replies brings intros (`INTROS_PER_FRIEND`, with a floor of `MIN_INTROS`), and asking more friends later adds more. `MIN_VOUCHES` (two) is only the minimum to start.
- **The keyboard gets out of the way.** A tap on anything that is not a text box closes it, one-line fields show "done", and while someone is typing the bottom button scrolls with the page instead of sitting above the keyboard. The app also shrinks to the space above the keyboard and scrolls the active box into the middle of it, so the box being typed in is never underneath (`src/lib/keyboard.ts`).
- **Examples look like examples.** Example text inside an empty box starts with "e.g." and is much dimmer than typed text. The sentence starters on the friend's form sit inside the same box as the line they start. A greyed-out button says what is still missing.
- **Text never covers a face.** Every intro card has the photo on top and the words below it.
- **No line under the tagline.** The welcome screen is the logo, "Introduced. Not swiped." and the two buttons. The founders tried a descriptive line there in two typefaces and decided the tagline says it all.
- **Black, olive and blush.** The dark-mode background is near black (`brand.black`), with olive cards and blush accents. The founders found olive on olive too green.
- Deal-breakers and extras (S3a, S3b) moved behind Edit profile on the Me tab. The blurb (S6) shows one draft with "Try another" and "Edit". The "You're live" screen (S7) is gone.
- **First intro free, the rest when you join.** The brief asked for payment at the first "Say hi", with all first intros free to view. The founders changed this twice. A single could read a name and the friend's name, then ask that friend for the intro directly and skip the fee, so names were moved behind the fee. Then they chose to give one intro away, so a tester sees the whole thing work once. Now the first intro is shown in full and the tester can say hi, match and chat for free. Every other intro shows the friend's line, the age, the city and which of the tester's friends it came through ("Tom has someone for you"), with the person's name and face hidden, and "See who they are" leads to the membership screen. Profile links for locked intros redirect there too.
- **Picks are asked first, and everyone makes a profile.** Each pick gets a message from the friend saying who the line is about. Opening it shows the line and a blurred photo. The pick makes their own profile (always free) before seeing the single, so both people control how they are shown. Then yes or no, with buttons. A no leads to "ask your own friends", where their first intro is free too.
- **Him, her, them.** Copy about a known person uses their pronoun. "They" is only for someone non-binary or when the gender is not known, and where a friend's gender is unknown the copy uses their name instead.
- **Photos are optional.** The tester is shown by their initial until they pick demo photos in Edit profile.
- **A full week for everyone.** If too few demo people fit both ways, the week is filled with people who match what the tester asked for.
- **Still true:** the single approves everything, yes and no are buttons, nothing leaves the device.

Made on 1 December 2026 after the first 20 survey responses. The biggest objections were "why not just ask my friends?" (6 of 20), privacy, and not understanding the idea from the first screen.

- **The pitch is on the welcome screen.** It now reads "The right person is one friend away." with "No swiping. No strangers. Nobody can browse you." under it. This replaces the earlier decision to keep that screen to the logo, tagline and buttons. The line has to work for a single person and for a friend, so it does not address either one alone.
- **Reach past your own circle.** A friend with nobody in mind can pass the ask on to one of their own friends (`/introduce?...&via=Tom&line=...`). That person does not know the single, so they skip the line and only pick. The hook, "How it works" and the ask message all say this.
- **The friend's job in one line.** The friend's first screen says "You don't browse anyone. You write a line about your friend, then pick people you already know."
- **Why these two.** For each pick the friend can tap one reason (same sense of humour, same values, same pace of life, just a hunch). It goes into the message, and the single's intro card shows "Why you two". On the single's side the reason is demo data.
- **Privacy is stated where it matters.** On the hook, on the ask screen ("Friends only see what they wrote") and under the yes and no buttons ("Passing is private").
- **One tap to pick a friend, one button to send.** The ask screen used to open, edit and send a draft per friend, and a tester who had "added 2 people" could not move on. Tapping a friend now picks them, one message goes to everyone picked, and the button reads "Ask 2 friends".
- **The hook is written in full sentences.** A tester found the clipped ones hard to follow.
- **The film starts on its second shot.** The first second was filmed upside down and testers found it odd.
- **Price unchanged** at A$99, by the founders' decision.

Made on 2 December 2026.

- **$49 to meet your match, guaranteed.** The founders set this as the proposition, with no time limit. The membership screen, the hook and the survey's price question all say it. On screen the guarantee is explained as a membership that lasts until you have met your match. The 12-month term and the weekly figure are gone from the config. Survey answers before this date were about A$99. The price is written as $49 with no country letter, because it is the same number in Australian and New Zealand dollars. The guarantee has its own screen (`/guarantee`), one tap from the price, and a full draft of the terms is in `docs/guarantee-terms.md`.

Made on 2 December 2026, after an independent feasibility study.

- **Share links carry nothing a server can see.** Links used to hold a first name, gender, who the person wants to meet and the friend's line after a "?", which is sent to the hosting company with every request. They now hold the same details after a "#", which a browser never sends (`src/lib/linkData.ts`). Old links still open. The live service should send one random code and keep the details on the server.
- **The banner is accurate.** It read "Nothing you type leaves your phone", which was not true once a link was shared. It now reads "Crux stores nothing you type".
- **Draft legal pages.** `/privacy` and `/terms` show a draft privacy policy and terms of use covering New Zealand, Australia, the United Kingdom and the United States. The text lives in `src/legal/*.json`, and `node scripts/gen-legal-docs.mjs` writes Markdown copies to `docs/` for a lawyer. Both are marked as drafts that have not had legal review. The company name, address, contact email and the privacy officer's surname are placeholders in `config.ts`.
- **Founders' decisions recorded:** the guarantee and the $49 price stay as they are.
- **The name on screen is now Nudge.** The founders adopted it as a working title on 2 December 2026. Every screen, the survey and the legal pages say Nudge. The web addresses, the repository and code names such as `onCrux` still say Crux. The survey's name question now asks about Nudge, and its answers are stored as `Name (Nudge): ...` so they stay apart from the earlier answers about Crux. The name has not been cleared for trade mark use.
- **Company details on the legal pages:** Enclosure Bay Limited, with Kane McErvale as privacy officer. The registered address is still a placeholder.
- **How it works speaks to both sides.** From the welcome screen it shows the single's three steps and the friend's three steps, with a button for each. From "I'm single" it shows the single's steps only. The wording uses one word for one thing: a friend "introduces" and you receive an "intro". The price, passing a request on and planning a date are no longer mentioned there.
- **Passing someone on asks them first.** After "Not for me", the tester can invite a friend. The invitation says nothing about the person. They are asked first, see the friend before the friend sees them, and are never told who passed. The Me tab setting is now "Open to being suggested".
- **One screen per door, and no "How it works" link on the welcome screen.** "I'm single" and "Introduce a friend" each open one screen (`src/components/PitchScreen.tsx`) with three numbered steps and one boxed note about money. Each step carries the answer to the worry testers raised at that step. This replaces the earlier hook screen, the "How it works" screen and the both-sides version described above.
- **Launch price.** The membership screen shows "Launch price", $49, a struck-through $99 and "50% off for the first 100 members. Then $99." The numbers are `PRICE_LABEL`, `REGULAR_PRICE_LABEL` and `LAUNCH_MEMBERS` in `config.ts`. The draft terms say the same. A struck-through price has to be a price that will really be charged.
- **The intros screen never scrolls.** The header and the buttons keep their size and the card takes the height that is left, so "Not for me", "Say hi" and "See who they are" are on screen on every phone. Tested from 320 x 480 up. The next card peeks in from the right, and a "1 of 3" counter with Back and Next buttons sits under the card.
- **The small logo is no longer squashed.** Letter spacing now scales with the logo's size.
- **Deal-breakers are about the other person.** Each row takes several answers ("175 to 185" and "Over 185" together). The rule "you can only filter on things you have answered yourself" is gone. It was a design rule in the brief, not a legal requirement.
- **The Me tab is called Profile, and it is one plain list.** Open to being suggested, membership, the guarantee, terms, privacy and dark mode are rows in a list instead of separate coloured boxes.
- **A pink full stop after the logo, and more room at the top.** The logo is "nudge" with a blush circle. Screens with no back button start 20 points lower.
- **The four tabs show on every screen** after the welcome screen and the two one-screen introductions. They are drawn once in `app/_layout.tsx`.
- **Chat:** tap one of their messages to heart it; "Delivered" then "Read" under your last message; pretend voice messages and photos; report or block from the top right. Read receipts can be turned off in Profile, Settings.
- **Report or block** (`src/components/ReportSheet.tsx`) from a chat or a profile. The friend who made the introduction is not told.
- **Profile extras:** your own job and height in your own words, a prompt you write yourself, interests you type in, and a 12 photo limit. Photos open full screen and zoom.
- **Profile page:** membership, tell a friend, and two groups that open when tapped: Settings, and Help and legal. In-app feedback lives under Help and legal.
- **Introduce a friend starts from a contact list.** Picking a contact fills in their first name. The rest of the form follows.
- **Wording:** the message to friends now says "You know great people, so I'm asking you first." A few dry lines were added elsewhere. The report screen has none.
- **Draft legal pages** now cover automatic checking of messages and media, unsolicited sexual content, and read receipts.
- **No screen says "two friends".** The single is asked to tap everyone they would trust, with a "Select all" link. The guarantee still names a minimum of two, because a refund condition has to be exact.
- **Sourced figures after an action** (`copy.facts`, shown with the `Fact` component). After asking friends: about a third of partnered US adults met through friends or family (Pew Research Center, 2019 survey, https://www.pewresearch.org/social-trends/2020/08/20/a-profile-of-single-americans/). After introducing a friend: meeting through friends fell from 33% to 20% of heterosexual US couples between 1995 and 2017 (Rosenfeld, Thomas and Hausen, PNAS 2019, https://pubmed.ncbi.nlm.nih.gov/31431531/). On the first sign-up screen: 78% of US dating app users feel burnt out at least sometimes (Forbes Health and OnePoll, 2024, an industry poll). All three are US figures. Nothing here may claim a result for Nudge itself until the pilot produces real numbers.

## How the demo behaves

- Asking a demo friend opens a draft message. Sending it marks them as asked and nothing else. "Skip ahead to their replies" makes every friend asked so far reply. The tester keeps or hides each line; two kept lines are enough to continue, more is fine.
- Each kept friend brings intros. If that friend wrote the person's line, the card says "Introduced by Tom"; otherwise it comes through them, for example "Introduced by Sam, a friend of Priya".
- The blurb is built from templates in `src/lib/blurb.ts` using the kept lines and first name.
- Intros respect the tester's "I'd like to meet" and the other person's.
- The first intro is free and shown in full. The rest arrive locked: the friend's line, no name, no face. "See who they are" opens membership (I4). "Pay" records the tap, shows "This is a prototype. No payment was taken." and reveals the intros. "Not now" records the tap and goes back to the locked cards.
- Every intro in the demo matches when the tester says hi, so the match, chat, plan and feedback screens can be reached from any card.
- Chat replies are scripted per person with a short delay.
- A small pink banner sits at the bottom of every screen from the start: "Give feedback any time. It takes two minutes". It opens the survey, so only the prototype link needs sending, and someone who stops early can still answer. The full end card still follows the date feedback screen (I8).
- The opening film and its music play only on the welcome screen. Leaving it pauses and mutes them.
- Introducing a friend is two steps (a line, then picks), a short "what happens next", then the Friends tab (M3). A pairing card (M4) appears there, and agreeing leads to M5.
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
- Payment: one $49 purchase through the app stores, with receipts and refunds. The guarantee needs written terms a lawyer has checked.
- Chat between two devices, with moderation, block and report.
- Date planning and the "share plan with a friend" safety feature.
- Post-date check-in and what, if anything, the matchmaker learns.
- Friends tab: live status of each friend introduced, the pairing suggestion and "your intro worked".
- Shareable cards and passing an intro on to a friend.
- Push notifications for new intros, friends' lines and messages.
- Account deletion, data export and the privacy policy.
- Chat extras shown here as pretend: voice messages, photos, hearting a message, and read receipts with an off switch.
- Automatic checking of every photo, video, voice message and written message before delivery, with the power to stop one or pause an account.
- A help line answered by an AI agent that sends high-risk reports to a person first. At launch it sends every report to a person.
- An admin website for the founders: sign-ups, payments and refunds, reports and what was done about each, banned accounts, and manual moderation.
- A support email address and a web address the founders control.
- Up to 12 photos and short videos per profile, resized and re-encoded on upload, with full-screen pinch zoom.
- In-app feedback that reaches the founders, and a "tell a friend" share.
- Picking a friend to introduce from the phone's own contacts. Follower lists from social apps are not available to outside apps.

## Suggestions not in the brief

Listed only. None are built.

- A "why this intro" line under the "Introduced by" pill, naming the mutual friend count and the preference that matched.
- Let a friend write a second line later ("an update from Priya").
- A short voice note from the friend in place of the written line.
- A weekly "intros arrive Monday" countdown on an empty I1.
- A single "pause" switch on the Me tab, since the membership copy promises it.
- A one-tap "thank your friend" after a good date.
