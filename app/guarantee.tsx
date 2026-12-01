// The guarantee, in plain words, one tap from the price. Reached from the membership screen.
import { View } from 'react-native';

import { PRICE_LABEL } from '../config';
import { Screen, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme';

export default function Guarantee() {
  const { c } = useTheme();
  return (
    <Screen back>
      <Stack gap={16}>
        <Wordmark size={28} />
        <T v="title">{copy.guarantee.title}</T>
        <T v="heading" color={c.accent}>{copy.guarantee.lead(PRICE_LABEL)}</T>
        <Stack gap={spacing.xl} style={{ marginTop: spacing.sm }}>
          {copy.guarantee.sections(PRICE_LABEL).map((s) => (
            <View key={s.title} style={{ borderLeftWidth: 3, borderLeftColor: c.accent, paddingLeft: spacing.lg, gap: 4 }}>
              <T v="bodyStrong">{s.title}</T>
              <T muted>{s.body}</T>
            </View>
          ))}
        </Stack>
        <T v="caption" faint>{copy.guarantee.draft}</T>
      </Stack>
    </Screen>
  );
}
