// The hook. Three reasons to care, said plainly, before anything is explained or asked.
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme';

export default function Hook() {
  const { c } = useTheme();
  return (
    <Screen back footer={<Button label={copy.hook.cta} onPress={() => router.push({ pathname: '/signup/example', params: { from: 'single' } })} />}>
      <Stack gap={12}>
        <T v="display">{copy.hook.title}</T>
        <T style={{ fontSize: 19, lineHeight: 27 }} muted>{copy.hook.sub}</T>
      </Stack>
      <Stack gap={spacing.xl} style={{ marginTop: spacing.xxl }}>
        {copy.hook.points.map((p) => (
          <View key={p.title} style={{ borderLeftWidth: 3, borderLeftColor: c.accent, paddingLeft: spacing.lg, gap: 4 }}>
            <T v="heading">{p.title}</T>
            <T muted>{p.body}</T>
          </View>
        ))}
      </Stack>
    </Screen>
  );
}
