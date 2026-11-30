// S0. Welcome. The opening film plays as soon as the app opens.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeroVideo } from '@/components/HeroVideo';
import { Button, Card, Overlay, Stack, T, Tagline, TextLink, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { setDoor, useYou } from '@/services';
import { brand, radius, spacing, type } from '@/theme';

// A soft fade from the film into the screen colour, without a gradient library.
const FADE_STEPS = [0.06, 0.14, 0.26, 0.42, 0.6, 0.8, 1];

export default function Welcome() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const you = useYou();
  const [what, setWhat] = useState(false);
  const [muted, setMuted] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={styles.hero}>
        <HeroVideo muted={muted} style={StyleSheet.absoluteFill} />
        <View style={styles.fade} pointerEvents="none">
          {FADE_STEPS.map((o) => <View key={o} style={{ flex: 1, backgroundColor: c.background, opacity: o }} />)}
        </View>
        <Pressable onPress={() => setMuted((m) => !m)} accessibilityRole="button" accessibilityLabel={muted ? copy.welcome.soundOn : copy.welcome.soundOff} hitSlop={8} style={({ pressed }) => [styles.sound, { top: insets.top + 12, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={[type.captionStrong, { color: brand.boneBright, fontSize: 13, lineHeight: 17 }]}>{muted ? copy.welcome.soundOn : copy.welcome.soundOff}</Text>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.lg), gap: spacing.sm }}>
        <View style={{ alignItems: 'center', gap: 6, marginBottom: spacing.lg }}>
          <Wordmark size={52} />
          <Tagline />
        </View>
        <Button label={copy.welcome.single} onPress={() => { setDoor('single'); router.push(you ? '/(tabs)/intros' : '/signup/start'); }} />
        <Button label={copy.welcome.friend} variant="secondary" onPress={() => { setDoor('friend'); router.push('/vouch'); }} />
        <TextLink label={copy.welcome.what} onPress={() => setWhat(true)} muted />
      </View>

      <Overlay visible={what} onDismiss={() => setWhat(false)}>
        <Stack>
          {copy.welcome.cards.map((card) => (
            <Card key={card.title}>
              <T v="heading">{card.title}</T>
              <T muted style={{ marginTop: 6 }}>{card.body}</T>
            </Card>
          ))}
          <Button label="Got it" onPress={() => setWhat(false)} />
        </Stack>
      </Overlay>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 220, overflow: 'hidden', backgroundColor: brand.oliveDeep },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 84 },
  sound: { position: 'absolute', right: 14, minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: 'rgba(24,33,14,0.62)', alignItems: 'center', justifyContent: 'center' },
});
