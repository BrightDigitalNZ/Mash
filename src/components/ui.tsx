// The component kit. Every screen builds from these so the look stays consistent and
// the tokens in src/theme stay the one place colours live.

import { Image, type ImageStyle } from 'expo-image';
import { router } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import {
  ActivityIndicator, Animated, Platform, Pressable, ScrollView, StyleSheet, Switch,
  Text as RNText, TextInput, type TextInputProps, type TextStyle, View, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copy } from '@/lib/copy';
import { useKeyboardOpen } from '@/lib/keyboard';
import { photo } from '@/data/photos';
import { imageSource } from '@/lib/image';
import { LIVE } from '@/live/api';
import { useScheme } from '@/services';
import { brand, fonts, radius, schemes, spacing, TAP_TARGET, type Colors, type } from '@/theme';

export function useTheme() {
  const scheme = useScheme();
  return { c: schemes[scheme], scheme };
}

// --- text ---------------------------------------------------------------------

type Variant = keyof typeof type;
type TProps = { v?: Variant; color?: string; muted?: boolean; faint?: boolean; center?: boolean; style?: TextStyle | TextStyle[]; children: ReactNode; numberOfLines?: number; accessibilityRole?: 'header' | 'text' };

export function T({ v = 'body', color, muted, faint, center, style, children, numberOfLines, accessibilityRole }: TProps) {
  const { c } = useTheme();
  const base = type[v] as TextStyle;
  const colour = color ?? (faint ? c.textFaint : muted ? c.textMuted : v === 'display' || v === 'title' || v === 'heading' ? c.heading : c.text);
  return (
    <RNText style={[base, { color: colour }, center && { textAlign: 'center' }, style]} numberOfLines={numberOfLines} accessibilityRole={accessibilityRole ?? (v === 'display' || v === 'title' ? 'header' : undefined)}>
      {children}
    </RNText>
  );
}

export function Wordmark({ size = 40, color }: { size?: number; color?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessibilityRole="header" accessibilityLabel="Nudge">
      <RNText style={[type.wordmark, { fontSize: size, lineHeight: Math.round(size * 1.2), letterSpacing: -size * 0.03, color: color ?? c.heading }]}>{copy.wordmark}</RNText>
      {/* The brand's pink full stop: a plain circle sitting on the baseline. */}
      <View style={{ width: Math.round(size * 0.2), height: Math.round(size * 0.2), borderRadius: size, backgroundColor: brand.blush, marginLeft: Math.max(2, Math.round(size * 0.05)), marginBottom: Math.round(size * 0.27) }} />
    </View>
  );
}

export function Tagline({ color }: { color?: string }) {
  const { c } = useTheme();
  return <RNText style={[type.tagline, { color: color ?? c.textMuted }]}>{copy.tagline}</RNText>;
}

// --- layout -------------------------------------------------------------------

// Breathing room above the logo on screens that have no back button.
const TOP_GAP = 20;
// Room above the back arrow, so it never sits tight against the top of the screen.
const TOP_GAP_BACK = 14;

type ScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  back?: boolean | (() => void);
  step?: string;
  padded?: boolean;
  topRight?: ReactNode;
  contentStyle?: ViewStyle;
};

export function Screen({ children, footer, scroll = true, back, step, padded = true, topRight, contentStyle }: ScreenProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  // While someone is typing, the footer scrolls with the page instead of sitting above the
  // keyboard, so the form gets the whole screen.
  const typing = useKeyboardOpen() && scroll;
  const pad = padded ? spacing.xl : 0;
  const footerBox = footer ? (
    <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.lg), gap: spacing.sm }}>{footer}</View>
  ) : null;
  const body = (
    <View style={[{ flexGrow: 1, paddingHorizontal: pad, paddingBottom: spacing.xl }, contentStyle]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top + (back || step || topRight ? TOP_GAP_BACK : TOP_GAP) }}>
      {(back || step || topRight) && (
        <View style={styles.header}>
          <View style={{ width: TAP_TARGET }}>{back ? <BackChevron onPress={typeof back === 'function' ? back : undefined} /> : null}</View>
          <T v="captionStrong" muted>{step ?? ''}</T>
          <View style={{ width: TAP_TARGET, alignItems: 'flex-end' }}>{topRight}</View>
        </View>
      )}
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'} showsVerticalScrollIndicator={false}>
          {body}
          {typing ? footerBox : null}
        </ScrollView>
      ) : (
        body
      )}
      {typing ? null : footerBox}
    </View>
  );
}

export function BackChevron({ onPress, color }: { onPress?: () => void; color?: string }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} accessibilityRole="button" accessibilityLabel={copy.back} hitSlop={8} style={({ pressed }) => [styles.chev, { backgroundColor: c.card, opacity: pressed ? 0.7 : 1 }]}>
      <RNText style={{ color: color ?? c.text, fontSize: 20, lineHeight: 22, marginLeft: -2 }}>‹</RNText>
    </Pressable>
  );
}

export function Stack({ gap = spacing.md, children, style }: { gap?: number; children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ gap }, style]}>{children}</View>;
}
export function Row({ gap = spacing.sm, children, style, wrap }: { gap?: number; children: ReactNode; style?: ViewStyle; wrap?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}
export function Spacer({ h = spacing.lg }: { h?: number }) {
  return <View style={{ height: h }} />;
}

export function Card({ children, style, onPress, accessibilityLabel }: { children: ReactNode; style?: ViewStyle; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const s = [styles.card, { backgroundColor: c.card }, style];
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={({ pressed }) => [s, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={s}>{children}</View>;
}

// --- buttons --------------------------------------------------------------------

type ButtonProps = { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean; loading?: boolean; small?: boolean; accessibilityLabel?: string; style?: ViewStyle };

export function Button({ label, onPress, variant = 'primary', disabled, loading, small, accessibilityLabel, style }: ButtonProps) {
  const { c } = useTheme();
  const bg = variant === 'primary' ? c.primaryBg : variant === 'danger' ? 'transparent' : 'transparent';
  const fg = variant === 'primary' ? c.primaryText : variant === 'danger' ? c.danger : c.secondaryText;
  const border = variant === 'secondary' ? c.secondaryBorder : variant === 'danger' ? c.danger : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: bg, borderColor: border, borderWidth: variant === 'primary' || variant === 'ghost' ? 0 : 1.5, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <RNText style={[type.button, small && { fontSize: 15, lineHeight: 20 }, { color: fg }]}>{label}</RNText>}
    </Pressable>
  );
}

export function TextLink({ label, onPress, muted }: { label: string; onPress: () => void; muted?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} hitSlop={8} style={({ pressed }) => [{ minHeight: TAP_TARGET, justifyContent: 'center', alignSelf: 'center', opacity: pressed ? 0.6 : 1 }]}>
      <RNText style={[type.bodyMedium, { color: muted ? c.textMuted : c.text, textDecorationLine: 'underline' }]}>{label}</RNText>
    </Pressable>
  );
}

// Round icon buttons under an intro card ("Not for me" / "Say hi"). Always buttons, never swipes.
// A choice with two lines: who you are, then what you get by tapping.
export function ChoiceButton({ title, sub, onPress, variant = 'primary' }: { title: string; sub: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'green' }) {
  const { c, scheme } = useTheme();
  const filled = variant === 'primary';
  const green = variant === 'green';
  const fg = filled ? c.primaryText : green ? brand.boneBright : c.secondaryText;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} style={({ pressed }) => [{ minHeight: 62, borderRadius: 22, paddingVertical: 9, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? c.primaryBg : green ? brand.olive : 'transparent', borderWidth: filled ? 0 : green ? (scheme === 'dark' ? 1 : 0) : 1.5, borderColor: green ? 'rgba(242,237,228,0.22)' : c.secondaryBorder, opacity: pressed ? 0.8 : 1 }]}>
      <RNText style={[type.button, { color: fg }]}>{title}</RNText>
      <RNText style={[type.caption, { color: fg, opacity: 0.78, fontSize: 14, lineHeight: 18 }]}>{sub}</RNText>
    </Pressable>
  );
}

export function RoundButton({ glyph, label, onPress, accent, size = 60 }: { glyph: string; label: string; onPress: () => void; accent?: boolean; size?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.75 : 1 }]}>
        <RNText style={{ fontSize: size * 0.4, lineHeight: size * 0.48, color: accent ? c.accent : c.text }}>{glyph}</RNText>
      </Pressable>
      <T v="captionStrong" muted>{label}</T>
    </View>
  );
}

// --- chips and pills --------------------------------------------------------------

export function Chip({ label, selected, onPress, accessibilityLabel }: { label: string; selected?: boolean; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const inner = (
    <RNText style={[type.captionStrong, { color: selected ? c.primaryText : c.text }]}>{label}</RNText>
  );
  const s = [styles.chip, { backgroundColor: selected ? c.primaryBg : c.card, borderColor: selected ? c.primaryBg : c.border }];
  if (!onPress) return <View style={s}>{inner}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!selected }} accessibilityLabel={accessibilityLabel ?? label} style={({ pressed }) => [s, pressed && { opacity: 0.75 }]}>
      {inner}
    </Pressable>
  );
}

export function Pill({ label, small }: { label: string; small?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: c.accent }, small && { paddingVertical: 3, paddingHorizontal: 9 }]}>
      <RNText style={[type.captionStrong, small && { fontSize: 13, lineHeight: 17 }, { color: c.accentText }]}>{label}</RNText>
    </View>
  );
}

export function Tick({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return (
    <Row gap={spacing.md} style={{ alignItems: 'flex-start' }}>
      <RNText style={{ color: c.success, fontSize: 17, lineHeight: 25 }}>✓</RNText>
      <T style={{ flex: 1 }}>{children}</T>
    </Row>
  );
}

// --- inputs ------------------------------------------------------------------------

export function Field({ label, hint, between, style, ...rest }: TextInputProps & { label: string; hint?: string; between?: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T v="captionStrong" muted>{label}</T>
      {between}
      <TextInput
        placeholderTextColor={c.placeholder}
        accessibilityLabel={label}
        {...(rest.multiline ? {} : { returnKeyType: 'done' as const, enterKeyHint: 'done' as const })}
        {...rest}
        style={[styles.input, { backgroundColor: c.field, color: c.text, borderColor: c.border }, rest.editable === false && { opacity: 0.7 }, rest.multiline && { minHeight: 110, textAlignVertical: 'top', paddingTop: 14 }, style]}
      />
      {hint ? <T v="caption" faint>{hint}</T> : null}
    </View>
  );
}

export function Toggle({ label, note, value, onValueChange }: { label: string; note?: string; value: boolean; onValueChange: (v: boolean) => void }) {
  const { c } = useTheme();
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="bodyStrong" style={{ flex: 1 }}>{label}</T>
        <Switch value={value} onValueChange={onValueChange} accessibilityLabel={label} trackColor={{ true: c.accent, false: c.border }} thumbColor={Platform.OS === 'android' ? (value ? brand.olive : brand.bone) : undefined} />
      </Row>
      {note ? <T v="caption" muted style={{ marginTop: 6 }}>{note}</T> : null}
    </Card>
  );
}

// --- small bits ----------------------------------------------------------------------

// A true, sourced figure shown right after someone does something useful. Never a number
// we made up: every one is listed with its source in the README.
export function Fact({ text, source, compact }: { text: string; source: string; compact?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ borderLeftWidth: 3, borderLeftColor: c.accent, paddingLeft: spacing.md, gap: 2 }} accessibilityLabel={`${text} Source: ${source}`}>
      <T v="bodyMedium" style={compact ? { fontSize: 15, lineHeight: 20 } : undefined}>{text}</T>
      <T v="caption" faint style={compact ? { fontSize: 12.5, lineHeight: 16 } : undefined}>{source}</T>
    </View>
  );
}

export function Sim({ children }: { children: ReactNode }) {
  if (LIVE) return null;
  return <T v="caption" faint>{children}</T>;
}

export function Dots({ count, index }: { count: number; index: number }) {
  const { c } = useTheme();
  return (
    <Row gap={6} style={{ justifyContent: 'center' }}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? c.text : c.border }} />
      ))}
    </Row>
  );
}

export function Progress({ value }: { value: number }) {
  const { c } = useTheme();
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.border, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <View style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, height: 6, backgroundColor: c.accent }} />
    </View>
  );
}

export function Photo({ id, style, radiusValue = radius.xl, label, blur }: { id: string; style?: ImageStyle; radiusValue?: number; label?: string; blur?: boolean }) {
  // A blurred photo is scaled up a little inside a clipped box so its soft edges do not show.
  if (blur) {
    return (
      <View style={[{ width: '100%', aspectRatio: 4 / 5, borderRadius: radiusValue, overflow: 'hidden' }, style as ViewStyle]}>
        <Image source={imageSource(id)} style={{ width: '100%', height: '100%', transform: [{ scale: 1.14 }] }} contentFit="cover" blurRadius={Platform.OS === 'web' ? 11 : 22} accessible={false} />
      </View>
    );
  }
  return <Image source={imageSource(id)} style={[{ width: '100%', aspectRatio: 4 / 5, borderRadius: radiusValue }, style]} contentFit="cover" transition={150} accessibilityLabel={label ?? ''} accessible={!!label} />;
}

export function Avatar({ id, size = 48, initial }: { id?: string; size?: number; initial?: string }) {
  const { c } = useTheme();
  if (!id) {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <RNText style={[type.bodyStrong, { color: c.accentText, fontSize: size * 0.4 }]}>{initial ?? '?'}</RNText>
      </View>
    );
  }
  return <Image source={imageSource(id)} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />;
}

export function VouchCard({ name, how, line, pinned, children }: { name: string; how?: string; line: string; pinned?: boolean; children?: ReactNode }) {
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill label={`Introduced by ${name}`} small />
        {pinned ? <T v="label" muted>PINNED</T> : null}
      </Row>
      <T v="quote" style={{ marginTop: 10 }}>“{line}”</T>
      {how ? <T v="caption" muted style={{ marginTop: 6 }}>{how}</T> : null}
      {children}
    </Card>
  );
}

// Overlays are positioned inside the screen rather than using a native Modal, so they stay
// inside the phone frame on desktop and render the same on web and native.
export function Overlay({ visible, onDismiss, children }: { visible: boolean; onDismiss?: () => void; children: ReactNode }) {
  const { c } = useTheme();
  if (!visible) return null;
  return (
    <FadeIn style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}>
      <Pressable style={[styles.sheetBackdrop, { backgroundColor: c.overlay }]} onPress={onDismiss} accessibilityRole={onDismiss ? 'button' : undefined} accessibilityLabel={onDismiss ? 'Close' : undefined}>
        <Pressable style={{ width: '100%', maxWidth: 340 }} onPress={() => {}} accessible={false}>{children}</Pressable>
      </Pressable>
    </FadeIn>
  );
}

export function Sheet({ visible, title, body, cta, onClose }: { visible: boolean; title: string; body?: string; cta: string; onClose: () => void }) {
  const { c } = useTheme();
  return (
    <Overlay visible={visible}>
      <View style={[styles.sheet, { backgroundColor: c.card }]} accessibilityViewIsModal>
        <T v="heading">{title}</T>
        {body ? <T muted style={{ marginTop: 8 }}>{body}</T> : null}
        <View style={{ height: spacing.lg }} />
        <Button label={cta} onPress={onClose} />
      </View>
    </Overlay>
  );
}

export function FadeIn({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: ViewStyle }) {
  const [op] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(op, { toValue: 1, duration: 260, delay, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [op, delay]);
  return <Animated.View style={[{ opacity: op }, style]}>{children}</Animated.View>;
}

function rgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

// A soft fade from a photo or film into the screen colour. A true gradient on the web;
// on iOS and Android, many thin bands with an eased opacity, which reads as smooth.
export function FadeToBackground({ height = 200 }: { height?: number }) {
  const { c } = useTheme();
  const base: ViewStyle = { position: 'absolute', left: 0, right: 0, bottom: -1, height };
  if (Platform.OS === 'web') {
    const g = `linear-gradient(to bottom, ${rgba(c.background, 0)} 0%, ${rgba(c.background, 0.06)} 20%, ${rgba(c.background, 0.22)} 42%, ${rgba(c.background, 0.5)} 62%, ${rgba(c.background, 0.8)} 80%, ${rgba(c.background, 0.95)} 92%, ${c.background} 100%)`;
    return <View pointerEvents="none" style={[base, { backgroundImage: g } as ViewStyle]} />;
  }
  const bands = 48;
  return (
    <View pointerEvents="none" style={base}>
      {Array.from({ length: bands }).map((_, i) => {
        const t = (i + 1) / bands;
        return <View key={i} style={{ flex: 1, backgroundColor: c.background, opacity: t * t * (3 - 2 * t) }} />;
      })}
    </View>
  );
}

export function PrototypeLabel() {
  const { c } = useTheme();
  return (
    <View style={{ paddingVertical: 4, paddingHorizontal: 8, alignItems: 'center', backgroundColor: c.card }} accessibilityRole="text">
      <RNText style={[type.label, { color: c.textMuted, letterSpacing: 0.2, fontSize: 11.5, textAlign: 'center' }]}>{copy.prototypeLabel}</RNText>
    </View>
  );
}

export function Divider() {
  const { c } = useTheme();
  return <View style={{ height: 1, backgroundColor: c.border, marginVertical: spacing.sm }} />;
}

export function useColors(): Colors {
  return useTheme().c;
}

const styles = StyleSheet.create({
  header: { height: 56, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  chev: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.lg, padding: spacing.lg },
  button: { minHeight: 54, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  buttonSmall: { minHeight: TAP_TARGET, paddingHorizontal: spacing.lg, alignSelf: 'flex-start' },
  chip: { minHeight: 42, paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  pill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 12 },
  input: { minHeight: 54, borderRadius: radius.md, borderWidth: 1.5, paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 17 },
  sheetBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { width: '100%', borderRadius: radius.xl, padding: spacing.xl },
});
