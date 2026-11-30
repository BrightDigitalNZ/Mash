import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { END_CARD_AFTER_MINUTES } from '../config';
import { PrototypeLabel, useTheme } from '@/components/ui';
import { markOpened } from '@/services';
import { useStore } from '@/store';
import { PHONE_HEIGHT, PHONE_WIDTH, brand } from '@/theme';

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
  InstrumentSerif_400Regular_Italic: require('../assets/fonts/InstrumentSerif_400Regular_Italic.ttf'),
};

const subscribeHydration = (cb: () => void) => useStore.persist.onFinishHydration(cb);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const hydrated = useSyncExternalStore(subscribeHydration, () => useStore.persist.hasHydrated(), () => false);

  const ready = hydrated && (fontsLoaded || !!fontError);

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
        <EndCardTimer />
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
        <PrototypeLabel />
      </View>
    );
  }
  const h = Math.min(PHONE_HEIGHT, height - 48);
  return (
    <View style={[styles.desk, { backgroundColor: scheme === 'dark' ? '#000000' : '#DDD6C8' }]}>
      <View style={[styles.phone, { width: PHONE_WIDTH, height: h, backgroundColor: c.background }]}>
        <View style={{ flex: 1 }}>{children}</View>
        <PrototypeLabel />
      </View>
    </View>
  );
}

// The end card appears after I8 or after a set number of minutes of use, once.
function EndCardTimer() {
  const pathname = usePathname();
  const firstOpenedAt = useStore((s) => s.firstOpenedAt);
  const endCardShown = useStore((s) => s.endCardShown);
  useEffect(() => {
    if (!firstOpenedAt || endCardShown) return;
    const due = new Date(firstOpenedAt).getTime() + END_CARD_AFTER_MINUTES * 60_000;
    const ms = Math.max(1000, due - Date.now());
    const t = setTimeout(() => {
      if (useStore.getState().endCardShown) return;
      // Only on one of the four tabs, so it never cuts into sign-up or an introduction.
      if (!['/intros', '/matchmaker', '/chats', '/me'].includes(pathname)) return;
      router.push('/end');
    }, ms);
    return () => clearTimeout(t);
  }, [firstOpenedAt, endCardShown, pathname]);
  return null;
}

const styles = StyleSheet.create({
  desk: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  phone: { borderRadius: 44, overflow: 'hidden', borderWidth: 10, borderColor: '#23251F', maxHeight: PHONE_HEIGHT },
});
