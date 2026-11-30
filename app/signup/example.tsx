// How it works: three steps and one made-up example of an intro, face blurred.
// No real member is shown before sign-up: Crux is curated, not a place to browse.
import { router } from 'expo-router';
import { View } from 'react-native';

import { ExampleIntro } from '@/components/IntroPager';
import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme';

function Step({ n }: { n: number }) {
  const { c } = useTheme();
  const s = copy.example.steps[n];
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <T v="captionStrong" color={c.accentText}>{n + 1}</T>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyStrong">{s.title}</T>
        <T muted>{s.body}</T>
      </View>
    </View>
  );
}

export default function HowItWorks() {
  return (
    <Screen back footer={<Button label={copy.example.cta} onPress={() => router.push('/signup/about')} />}>
      <Stack gap={18}>
        <T v="title">{copy.example.title}</T>
        <Step n={0} />
        <Step n={1} />
        <ExampleIntro />
        <Step n={2} />
      </Stack>
    </Screen>
  );
}
