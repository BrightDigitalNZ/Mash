# Image credits

Every image bundled with the prototype, its source and its licence. Hard rule 8 of the brief: images must be licensed, and nothing from the founders' deck (watermarked stock) is used. Nothing here comes from the deck.

## Photos supplied by the founders (Tina, 29 November 2026, "Profiles.zip")

| File in `assets/photos/` | Original file | Used for | Source and licence |
| --- | --- | --- | --- |
| `leo-1.jpg`, `you-1.jpg` | `IMG_1125.jpeg` | Leo; tester photo choice 1 | Supplied by Tina. **Source and licence to be confirmed by the founders** |
| `mateo-1.jpg`, `you-2.jpg` | `IMG_1126.jpeg` | Mateo; tester photo choice 2 | Supplied by Tina. **Source and licence to be confirmed by the founders** |
| `mia-1.jpg`, `you-3.jpg` | `IMG_1138.jpeg` (cropped to the central frame) | Mia; tester photo choice 3 | Supplied by Tina. **Source and licence to be confirmed by the founders** |
| `sophie-1.jpg`, `you-4.jpg` | `VERVEHOTEL-503.jpg` | Sophie; tester photo choice 4 | Supplied by Tina. Appears to be a Verve Portraits shoot. **Confirm model release covers this use** |
| `nina-1.jpg`, `you-5.jpg` | `VERVEHOTEL-1616.jpg` | Nina; tester photo choice 5 | Supplied by Tina. Appears to be a Verve Portraits shoot. **Confirm model release covers this use** |

## Photos and video supplied by the founders (Tin, 30 November 2026)

| File | Original | Used for | Source and licence |
| --- | --- | --- | --- |
| `assets/video/intro.mp4` | `Crux_vertical-Small.mp4`, re-encoded to H.264 | Opening film on the welcome screen | Supplied by Tin. A montage of what look like stock clips. **Source and licence of each clip to be confirmed by the founders** |
| `assets/photos/hero.jpg` | First frame of the same video | Poster shown before the film starts | As above |
| `assets/photos/scene-friends.jpg` | Two people on a couch looking at a phone (top strip with a caption overlay cropped off) | Vouch tab, before the tester has vouched for anyone | Supplied by Tin. **Source and licence to be confirmed** |
| `assets/photos/scene-date.jpg` | Two people's hands across a table | "Your vouch worked" screen | Supplied by Tin. **Source and licence to be confirmed** |
| `assets/photos/ava-1.jpg` | Woman with curly hair and glasses, cropped from a 570 x 370 image | Ava's profile photo | Supplied by Tin. Low resolution; looks like a stock preview. **Source and licence to be confirmed, and a full-size file would look sharper** |

Not used: a photo of a couple walking at night with coffee cups. It carries a stock library's watermark in the top-left corner, which means it is an unlicensed preview. It can go in once the licensed, unwatermarked file is supplied.

The three `IMG_` files have no embedded credit and look like images saved from social media. Before the link goes to friends, either confirm their licence or replace them. Replacing is one file swap plus `node scripts/gen-photos.mjs`.

## Stock photos from Unsplash (added 30 November 2026)

Stand-ins until the founders supply their own. All eight come from Unsplash's free library and are used under the [Unsplash Licence](https://unsplash.com/license): free to use, including commercially, with no attribution required. Each was downloaded from the address shown, cropped to 1000 x 1250 around the face. Photographer names were not recorded, because the photo pages could not be opened from the build environment; the licence does not require them.

| File in `assets/photos/` | Used for | Source |
| --- | --- | --- |
| `dan-1.jpg` | Dan | https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d |
| `jordan-1.jpg` | Jordan | https://images.unsplash.com/photo-1539571696357-5a69c17a67c6 |
| `ruth-1.jpg` | Ruth | https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91 |
| `nico-1.jpg` | Nico | https://images.unsplash.com/photo-1566492031773-4f4e44671857 |
| `zoe-1.jpg` | Zoe | https://images.unsplash.com/photo-1548142813-c348350df52b |
| `jack-1.jpg` | Jack | https://images.unsplash.com/photo-1544723795-3fb6469f5b39 |
| `ruby-1.jpg` | Ruby | https://images.unsplash.com/photo-1580489944761-15a19d654956 |
| `theo-1.jpg` | Theo | https://images.unsplash.com/photo-1500648767791-00dcc994a43e |

A caution for anything beyond a private test: the Unsplash Licence covers the photograph, not the person in it. Showing a real, recognisable person as a member of a dating app is the kind of use stock libraries treat as sensitive. The prototype labels everything as demo data and is hidden from search engines, which keeps the risk low for a test among friends. For a public launch, use photos with model releases or of people who have agreed.

## Generated for this prototype

| File | Used for | Licence |
| --- | --- | --- |
| `assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash-icon.png`, `assets/favicon.png` | App icon, splash, favicon | Generated in this repository from the wordmark in Figtree |

## Typeface

Instrument Serif by Instrument (Rodrigo Fuenzalida and Jordan Egstad). SIL Open Font License 1.1. The italic, in `assets/fonts/`, used for the line under the tagline.

Figtree by Erik Kennedy. SIL Open Font License 1.1. The font files are in `assets/fonts/` (app) and `survey/fonts/` (survey) and are served with each site; nothing is loaded from Google Fonts at runtime.
