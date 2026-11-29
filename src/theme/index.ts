// Brand tokens, sampled from the founders' deck ("Introducing Crux", November 2026).
// Approximate. Correct them here and every screen follows.

export const brand = {
  olive: '#2A3C1E',
  oliveDeep: '#18210E',
  oliveField: '#253319',
  bone: '#F2EDE4',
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
  background: brand.oliveDeep,
  card: brand.oliveField,
  field: brand.oliveField,
  border: 'rgba(242,237,228,0.16)',
  text: brand.bone,
  textMuted: 'rgba(242,237,228,0.74)',
  textFaint: 'rgba(242,237,228,0.5)',
  heading: brand.bone,
  primaryBg: brand.bone,
  primaryText: brand.olive,
  secondaryBorder: 'rgba(242,237,228,0.55)',
  secondaryText: brand.bone,
  accent: brand.blush,
  accentText: brand.olive,
  success: '#9BD08A',
  danger: '#F28B82',
  overlay: 'rgba(24,33,14,0.86)',
  tabBar: brand.oliveField,
  tabActive: brand.bone,
  tabInactive: 'rgba(242,237,228,0.5)',
};

export const light: Colors = {
  background: brand.bone,
  card: brand.boneCard,
  field: '#FFFFFF',
  border: 'rgba(26,26,26,0.14)',
  text: brand.ink,
  textMuted: 'rgba(26,26,26,0.72)',
  textFaint: 'rgba(26,26,26,0.5)',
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
  tabInactive: 'rgba(42,60,30,0.5)',
};

export const schemes: Record<Scheme, Colors> = { dark, light };

// Figtree, loaded once in app/_layout.tsx from @expo-google-fonts/figtree.
export const fonts = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'Figtree_800ExtraBold',
  black: 'Figtree_900Black',
} as const;

export const type = {
  wordmark: { fontFamily: fonts.black, letterSpacing: -2 },
  tagline: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 3.2, lineHeight: 16 },
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 38, letterSpacing: -0.8 },
  title: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 30, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 23 },
  quote: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  captionStrong: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 1.4 },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 12, md: 16, lg: 20, xl: 24, pill: 999 } as const;

// Phone frame used on desktop widths. 390 x 844 points is an iPhone 14 / 15.
export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
export const TAP_TARGET = 44;
