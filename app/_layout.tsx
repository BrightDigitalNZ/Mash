import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FEEDBACK_BANNER_AFTER_MINUTES, SURVEY_URL } from '../config';
import { PrototypeLabel, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { installTapToDismiss, useKeyboardOpen } from '@/lib/keyboard';
import { markOpened } from '@/services';
import { useStore } from '@/store';
import { PHONE_HEIGHT, PHONE_WIDTH, brand, type } from '@/theme';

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

  useEffect(() => {
    if (ready) {
      markOpened();
      SplashScreen.hideAsync().catch(() => {});
    }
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
        <FeedbackBanner />
        <PrototypeLabel />
      </View>
    );
  }
  const h = Math.min(PHONE_HEIGHT, height - 48);
  return (
    <View style={[styles.desk, { backgroundColor: scheme === 'dark' ? '#000000' : '#DDD6C8' }]}>
      <View style={[styles.phone, { width: PHONE_WIDTH, height: h, backgroundColor: c.background }]}>
        <View style={{ flex: 1 }}>{children}</View>
        <FeedbackBanner />
        <PrototypeLabel />
      </View>
    </View>
  );
}

// A small banner that appears once someone has had a few minutes with the prototype. It
// sits at the bottom of every screen and opens the survey, so only one link ever needs
// sending. It never interrupts, and it steps aside while the keyboard is up.
function FeedbackBanner() {
  const firstOpenedAt = useStore((s) => s.firstOpenedAt);
  const typing = useKeyboardOpen();
  const [due, setDue] = useState(false);
  useEffect(() => {
    if (!firstOpenedAt) return;
    const ms = new Date(firstOpenedAt).getTime() + FEEDBACK_BANNER_AFTER_MINUTES * 60_000 - Date.now();
    const t = setTimeout(() => setDue(true), Math.max(0, ms));
    return () => { clearTimeout(t); setDue(false); };
  }, [firstOpenedAt]);
  if (!due || typing || !SURVEY_URL) return null;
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
