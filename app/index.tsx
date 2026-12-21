// S0. Welcome. The opening film plays as soon as the app opens.
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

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
        {/* Sound on and off, as a speaker. The film starts muted. */}
        <Pressable onPress={() => setMuted((m) => !m)} accessibilityRole="button" accessibilityLabel={muted ? copy.welcome.soundOn : copy.welcome.soundOff} hitSlop={10} style={({ pressed }) => [styles.round, { right: 14, top: insets.top + 12, opacity: pressed ? 0.7 : 1 }]}>
          <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={20} color={brand.boneBright} />
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: spacing.xl, marginTop: -44, paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.sm }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Wordmark size={48} />
          <Tagline />
        </View>
        <View style={{ marginTop: spacing.xxl }}>
          <ChoiceButton title={copy.welcome.single} sub={copy.welcome.singleSub} onPress={() => { setDoor('single'); router.push(you ? '/(tabs)/intros' : '/signup/hook'); }} />
          {/* The price belongs to "I'm single", so it sits right under it. */}
          <T v="caption" center faint style={{ fontSize: 13, lineHeight: 18, marginTop: spacing.sm }}>{copy.offer.line(PRICE_LABEL)}</T>
        </View>
        <View style={{ marginTop: spacing.xl }}>
          <ChoiceButton title={copy.welcome.friend} sub={copy.welcome.friendSub} variant="green" onPress={() => { setDoor('friend'); router.push('/friend'); }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 90, overflow: 'hidden', backgroundColor: brand.black },
  round: { position: 'absolute', width: 40, height: 40, borderRadius: radius.pill, backgroundColor: 'rgba(15,16,14,0.62)', alignItems: 'center', justifyContent: 'center' },
});
