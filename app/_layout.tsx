import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SURVEY_URL } from '../config';
import { PrototypeLabel, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { installKeepFieldVisible, installTapToDismiss, useKeyboardOpen } from '@/lib/keyboard';
import { LIVE } from '@/live/api';
import { markOpened } from '@/services';
import { sync } from '@/services/live';
import { useStore } from '@/store';
import { PHONE_HEIGHT, PHONE_WIDTH, brand, fonts, type } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Figtree, bundled with the app. The one place the typeface is loaded; swap files here.
// The files live in assets/fonts, not node_modules: static hosts such as Vercel do not
// upload any folder called node_modules, which would leave the web build without its font.
const FONT_FILES = {
  Figtree_400Regular: require('../assets/fonts/Figtree_400Regular.ttf'),
  Figtree_500Medium: require('../assets/fonts/Figtree_500Medium.ttf'),
  Figtree_600SemiBold: require('../assets/fonts/Figtree_600SemiBold.ttf'),
  Figtree_700Bold: require('../assets/fonts/Figtree_700Bold.ttf'),
  Figtree_800ExtraBold: require('../assets/fonts/Figtree_800ExtraBold.ttf'),
  Figtree_900Black: require('../assets/fonts/Figtree_900Black.ttf'),
};

const subscribeHydration = (cb: () => void) => useStore.persist.onFinishHydration(cb);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const hydrated = useSyncExternalStore(subscribeHydration, () => useStore.persist.hasHydrated(), () => false);

  const ready = hydrated && (fontsLoaded || !!fontError);

  useEffect(() => installTapToDismiss(), []);
  useEffect(() => installKeepFieldVisible(), []);

  useEffect(() => {
    if (ready) {
      markOpened();
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  // Closed testing: a tester's link ends in #t=the-code. Remember it, so sign-in never asks.
  useEffect(() => {
    if (!LIVE || !ready || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const m = /[#&?]t=([A-Za-z0-9-]{3,80})/.exec(window.location.href);
    if (m) useStore.getState().patch({ testerCode: m[1].replace(/-/g, ' ') });
  }, [ready]);

  // Live: fetch what the server has for this person when the app opens, when it comes back
  // to the front, and every twenty seconds while it is open.
  useEffect(() => {
    if (!LIVE || !ready) return;
    const pull = () => { sync().catch(() => {}); };
    pull();
    const timer = setInterval(() => { if (AppState.currentState === 'active') pull(); }, 20_000);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') pull(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: brand.black }} />;

  return (
    <SafeAreaProvider>
      <Frame>
        <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 180, contentStyle: { backgroundColor: 'transparent' } }} />
      </Frame>
    </SafeAreaProvider>
  );
}

// On desktop widths the app sits inside a centred phone-sized frame so it still reads
// as an app. On phones it fills the screen.
function Frame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { c, scheme } = useTheme();
  const desktop = Platform.OS === 'web' && width >= 600;
  if (!desktop) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <View style={{ flex: 1 }}>{children}</View>
        <AppTabs />
        <FeedbackBanner />
        {LIVE ? null : <PrototypeLabel />}
      </View>
    );
  }
  const h = Math.min(PHONE_HEIGHT, height - 48);
  return (
    <View style={[styles.desk, { backgroundColor: scheme === 'dark' ? '#000000' : '#DDD6C8' }]}>
      <View style={[styles.phone, { width: PHONE_WIDTH, height: h, backgroundColor: c.background }]}>
        <View style={{ flex: 1 }}>{children}</View>
        <AppTabs />
        <FeedbackBanner />
        {LIVE ? null : <PrototypeLabel />}
      </View>
    </View>
  );
}

// The four tabs, on every screen once someone is past the welcome screen and the one-screen
// introduction, so there is always a way to get anywhere. They step aside for the keyboard.
const TABS: { key: string; href: '/intros' | '/matchmaker' | '/chats' | '/me'; glyph: string; label: string; starts: string[] }[] = [
  { key: 'intros', href: '/intros', glyph: '⌂', label: copy.tabs.intros, starts: ['/intros', '/intro/', '/membership', '/guarantee'] },
  { key: 'friends', href: '/matchmaker', glyph: '+', label: copy.tabs.friends, starts: ['/matchmaker', '/introduce', '/pairing', '/worked', '/vouch'] },
  { key: 'chats', href: '/chats', glyph: '◠', label: copy.tabs.chats, starts: ['/chats', '/chat/', '/match/', '/plan/', '/feedback/'] },
  { key: 'me', href: '/me', glyph: '◯', label: copy.tabs.me, starts: ['/me', '/signup/profile', '/signup/more', '/signup/dealbreakers', '/terms', '/privacy'] },
];
const NO_TABS = ['/', '/signup/hook', '/friend', '/end'];

function AppTabs() {
  const { c } = useTheme();
  const path = usePathname();
  const typing = useKeyboardOpen();
  const token = useStore((s) => s.token);
  // In the live app the tabs mean nothing until someone has signed in.
  if (typing || NO_TABS.includes(path) || (LIVE && !token)) return null;
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', height: 64, paddingTop: 6, backgroundColor: c.tabBar, borderTopWidth: 1, borderTopColor: c.border }}>
      {TABS.map((t) => {
        const on = t.starts.some((s) => path === s || path.startsWith(s));
        const color = on ? c.tabActive : c.tabInactive;
        return (
          <Pressable key={t.key} onPress={() => router.navigate(t.href)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t.label} style={({ pressed }) => [{ flex: 1, alignItems: 'center', opacity: pressed ? 0.6 : 1 }]}>
            <Text style={{ color, fontSize: 20, lineHeight: 24 }}>{t.glyph}</Text>
            <Text style={{ color, fontFamily: fonts.semibold, fontSize: 12.5, marginTop: 2 }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A small banner at the bottom of every screen, from the first one, that opens the
// survey. Testers can give feedback whenever they like, including if they stop early, and
// only one link ever needs sending. It steps aside while the keyboard is up.
function FeedbackBanner() {
  const typing = useKeyboardOpen();
  if (LIVE || typing || !SURVEY_URL) return null;
  return (
    <Pressable onPress={() => Linking.openURL(SURVEY_URL).catch(() => {})} accessibilityRole="link" accessibilityLabel={copy.feedbackBanner} style={({ pressed }) => [styles.banner, { opacity: pressed ? 0.85 : 1 }]}>
      <Text style={[type.captionStrong, { color: brand.olive }]}>{copy.feedbackBanner}  →</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  desk: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  banner: { minHeight: 44, backgroundColor: brand.blush, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  phone: { borderRadius: 44, overflow: 'hidden', borderWidth: 10, borderColor: '#23251F', maxHeight: PHONE_HEIGHT },
});
