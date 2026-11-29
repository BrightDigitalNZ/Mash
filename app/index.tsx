// S0. Welcome.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Overlay, Stack, T, Tagline, TextLink, Wordmark, useTheme } from '@/components/ui';
import { photos } from '@/data/photos';
import { copy } from '@/lib/copy';
import { setDoor, useYou } from '@/services';
import { spacing } from '@/theme';

export default function Welcome() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const you = useYou();
  const [what, setWhat] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Image source={photos.hero} style={styles.hero} contentFit="cover" accessibilityLabel="" />
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.lg), gap: spacing.sm, flex: 1 }}>
        <View style={{ alignItems: 'center', gap: 6, marginBottom: spacing.lg }}>
          <Wordmark size={48} />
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
  hero: { width: '100%', flex: 1.1, minHeight: 240 },
});
