// S0. Welcome. The opening film plays as soon as the app opens.
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroVideo } from '@/components/HeroVideo';
import { Button, FadeToBackground, T, Tagline, Wordmark, useTheme, TextLink } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { setDoor, useToken, useYou } from '@/services';
import { brand, radius, spacing, type } from '@/theme';

export default function Welcome() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const you = useYou();
  const token = useToken();
  const [muted, setMuted] = useState(true);
  const [inFront, setInFront] = useState(true);

  // The film and its music belong to this screen only. Leaving it stops both, and coming
  // back starts the film again with the sound off.
  useFocusEffect(
    useCallback(() => {
      setInFront(true);
      return () => {
        setInFront(false);
        setMuted(true);
      };
    }, []),
  );

  if (LIVE && token && you) return <Redirect href="/(tabs)/intros" />;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={styles.hero}>
        <HeroVideo muted={muted} playing={inFront} style={StyleSheet.absoluteFill} />
        <FadeToBackground height={230} />
        <Pressable onPress={() => setMuted((m) => !m)} accessibilityRole="button" accessibilityLabel={muted ? copy.welcome.soundOn : copy.welcome.soundOff} hitSlop={8} style={({ pressed }) => [styles.sound, { top: insets.top + 12, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[type.captionStrong, { color: brand.boneBright, fontSize: 13, lineHeight: 17 }]}>{muted ? copy.welcome.soundOn : copy.welcome.soundOff}</Text>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: spacing.xl, marginTop: -64, paddingBottom: Math.max(insets.bottom, spacing.lg), gap: spacing.sm }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Wordmark size={56} />
          <Tagline />
        </View>
        <View style={{ alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, marginBottom: spacing.xl }}>
          <T v="title" center>{copy.welcome.pitch}</T>
          <T v="captionStrong" center color={brand.blush}>{copy.welcome.proof}</T>
        </View>
        <Button label={copy.welcome.single} onPress={() => { setDoor('single'); router.push(you ? '/(tabs)/intros' : '/signup/hook'); }} />
        <Button label={copy.welcome.friend} variant="secondary" onPress={() => { setDoor('friend'); router.push('/friend'); }} />
        {LIVE && !token ? <TextLink label={copy.welcome.signIn} muted onPress={() => router.push('/signup/phone')} /> : null}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 220, overflow: 'hidden', backgroundColor: brand.black },
  sound: { position: 'absolute', right: 14, minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(15,16,14,0.62)', alignItems: 'center', justifyContent: 'center' },
});
