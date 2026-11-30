// Brand tokens, sampled from the founders' deck ("Introducing Crux", November 2026).
// Approximate. Correct them here and every screen follows.

import { Platform } from 'react-native';

export const brand = {
  black: '#0F100E', // dark-mode screen background. Black, olive and blush together
  olive: '#2A3C1E',
  oliveDeep: '#18210E',
  oliveField: '#253319',
  bone: '#F2EDE4',
  boneBright: '#FBF9F5', // dark-mode text: a whiter bone, for contrast on olive
  boneCard: '#E8E3D9',
  blush: '#FFB8C9',
  ink: '#1A1A1A',
} as const;

export type Scheme = 'dark' | 'light';

export type Colors = {
  background: string;
  card: string;
  field: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  heading: string;
  primaryBg: string;
  primaryText: string;
  secondaryBorder: string;
  secondaryText: string;
  accent: string;
  accentText: string;
  success: string;
  danger: string;
  overlay: string;
  tabBar: string;
  tabActive: string;
  tabInactive: string;
};

export const dark: Colors = {
  background: brand.black,
  card: brand.olive,
  field: '#1A2413',
  border: 'rgba(242,237,228,0.2)',
  text: brand.boneBright,
  textMuted: 'rgba(251,249,245,0.86)',
  textFaint: 'rgba(251,249,245,0.7)',
  heading: brand.boneBright,
  primaryBg: brand.bone,
  primaryText: brand.olive,
  secondaryBorder: 'rgba(242,237,228,0.6)',
  secondaryText: brand.boneBright,
  accent: brand.blush,
  accentText: brand.olive,
  success: '#9BD08A',
  danger: '#F28B82',
  overlay: 'rgba(15,16,14,0.84)',
  tabBar: '#161A12',
  tabActive: brand.bone,
  tabInactive: 'rgba(251,249,245,0.68)',
};

export const light: Colors = {
  background: brand.bone,
  card: brand.boneCard,
  field: '#FFFFFF',
  border: 'rgba(26,26,26,0.14)',
  text: brand.ink,
  textMuted: 'rgba(26,26,26,0.8)',
  textFaint: 'rgba(26,26,26,0.64)',
  heading: brand.olive,
  primaryBg: brand.olive,
  primaryText: brand.bone,
  secondaryBorder: brand.olive,
  secondaryText: brand.olive,
  accent: brand.blush,
  accentText: brand.olive,
  success: '#2F6B2A',
  danger: '#A8322B',
  overlay: 'rgba(242,237,228,0.9)',
  tabBar: brand.boneCard,
  tabActive: brand.olive,
  tabInactive: 'rgba(42,60,30,0.66)',
};

export const schemes: Record<Scheme, Colors> = { dark, light };

// Figtree, loaded once in app/_layout.tsx from assets/fonts. On the web each family carries
// a sans-serif fallback, so text never drops to the browser's serif default if a font file
// is slow or missing.
const family = (name: string) => (Platform.OS === 'web' ? `${name}, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` : name);

export const fonts = {
  regular: family('Figtree_400Regular'),
  medium: family('Figtree_500Medium'),
  semibold: family('Figtree_600SemiBold'),
  bold: family('Figtree_700Bold'),
  extrabold: family('Figtree_800ExtraBold'),
  black: family('Figtree_900Black'),
  // An elegant italic accent (Instrument Serif), used sparingly: the line under the tagline.
  accent: Platform.OS === 'web' ? "InstrumentSerif_400Regular_Italic, Georgia, 'Times New Roman', serif" : 'InstrumentSerif_400Regular_Italic',
} as const;

// Sized to match the survey site: 17 point body, nothing smaller than 12.
export const type = {
  wordmark: { fontFamily: fonts.black, letterSpacing: -2 },
  tagline: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 3.2, lineHeight: 16 },
  accent: { fontFamily: fonts.accent, fontSize: 23, lineHeight: 28, fontStyle: 'italic' as const },
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 38, letterSpacing: -0.8 },
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 32, letterSpacing: -0.6 },
  heading: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 27, letterSpacing: -0.3 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 25 },
  bodyMedium: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 25 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25 },
  quote: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 26 },
  caption: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  captionStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  button: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 12, md: 16, lg: 20, xl: 24, pill: 999 } as const;

// Phone frame used on desktop widths. 390 x 844 points is an iPhone 14 / 15.
export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
export const TAP_TARGET = 44;
