// S0. Welcome. The opening film plays as soon as the app opens.
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroVideo } from '@/components/HeroVideo';
import { PRICE_LABEL } from '../config';
import { ChoiceButton, FadeToBackground, T, Tagline, Wordmark, useTheme } from '@/components/ui';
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
        <FadeToBackground height={150} />
        <Pressable onPress={() => setMuted((m) => !m)} accessibilityRole="button" accessibilityLabel={muted ? copy.welcome.soundOn : copy.welcome.soundOff} hitSlop={8} style={({ pressed }) => [styles.pill, { right: 14, top: insets.top + 12, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[type.captionStrong, { color: brand.boneBright, fontSize: 13, lineHeight: 17 }]}>{muted ? copy.welcome.soundOn : copy.welcome.soundOff}</Text>
        </Pressable>
        {LIVE && !token ? (
          <Pressable onPress={() => router.push('/signup/phone')} accessibilityRole="button" accessibilityLabel={copy.welcome.signIn} hitSlop={8} style={({ pressed }) => [styles.pill, { left: 14, top: insets.top + 12, opacity: pressed ? 0.7 : 1 }]}>
            <Text style={[type.captionStrong, { color: brand.boneBright, fontSize: 13, lineHeight: 17 }]}>{copy.welcome.signIn}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ paddingHorizontal: spacing.xl, marginTop: -44, paddingBottom: Math.max(insets.bottom, spacing.md), gap: spacing.sm }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Wordmark size={44} />
          <Tagline />
        </View>
        <View style={{ alignItems: 'center', gap: 2, marginTop: spacing.sm }}>
          <T v="heading" center>{copy.welcome.pitch}</T>
          <T center muted>{copy.welcome.proof}</T>
        </View>
        {/* How it works, before anything is asked for. */}
        <View style={{ gap: 6, marginVertical: spacing.sm }} accessibilityRole="list">
          {copy.welcome.steps.map((step, n) => (
            <View key={step} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: brand.blush, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={[type.captionStrong, { color: brand.olive, fontSize: 12.5, lineHeight: 16 }]}>{n + 1}</Text>
              </View>
              <T v="caption" style={{ flex: 1, fontSize: 15, lineHeight: 20 }}>{step}</T>
            </View>
          ))}
        </View>
        <ChoiceButton title={copy.welcome.single} sub={copy.welcome.singleSub} onPress={() => { setDoor('single'); router.push(you ? '/(tabs)/intros' : '/signup/hook'); }} />
        <ChoiceButton title={copy.welcome.friend} sub={copy.welcome.friendSub} variant="secondary" onPress={() => { setDoor('friend'); router.push('/friend'); }} />
        <T v="caption" center faint style={{ fontSize: 13, lineHeight: 17 }}>{copy.offer.line(PRICE_LABEL)}</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 90, overflow: 'hidden', backgroundColor: brand.black },
  pill: { position: 'absolute', minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(15,16,14,0.62)', alignItems: 'center', justifyContent: 'center' },
});
