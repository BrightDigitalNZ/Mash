// "See an example": one introduction from start to finish, with made-up people, so a single
// can picture it before giving any details.
import { router } from 'expo-router';
import { View } from 'react-native';

import { ExampleIntro } from '@/components/IntroPager';
import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme';

export default function How() {
  const { c } = useTheme();
  return (
    <Screen back footer={<Button label={copy.how.cta} onPress={() => (router.canGoBack() ? router.back() : router.replace('/signup/hook'))} />}>
      <Stack gap={16}>
        <T v="title">{copy.how.title}</T>
        <Stack gap={14}>
          {copy.how.steps.map((s, n) => (
            <View key={s.title} style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                <T v="captionStrong" color={c.accentText}>{n + 1}</T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T style={{ color: c.text }}>{s.title}</T>
                <T v="caption" muted>{s.body}</T>
              </View>
            </View>
          ))}
        </Stack>
        <T v="caption" faint style={{ marginTop: spacing.sm }}>{copy.how.card}</T>
        <ExampleIntro />
        <T v="caption" muted>{copy.how.free}</T>
      </Stack>
    </Screen>
  );
}
