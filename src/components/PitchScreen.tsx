// The one screen between the welcome screen and the first box to fill in: a headline, a
// line under it, three numbered steps, one boxed note about money, and one button. Singles
// and friends see the same layout with their own words.
import { View } from 'react-native';

import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { radius, spacing } from '@/theme';

type Props = { title: string; sub?: string; points: { title: string; body: string }[]; note?: { title: string; body: string }; numbered?: boolean; cta: string; onCta: () => void };

export function PitchScreen({ title, sub, points, note, numbered, cta, onCta }: Props) {
  const { c } = useTheme();
  return (
    <Screen back footer={<Button label={cta} onPress={onCta} />}>
      <Stack gap={8}>
        <T v="title">{title}</T>
        {sub ? <T muted>{sub}</T> : null}
      </Stack>
      <Stack gap={14} style={{ marginTop: spacing.lg }}>
        {points.map((p, i) =>
          numbered ? (
            <View key={p.title} style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                <T v="captionStrong" color={c.accentText}>{i + 1}</T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyStrong" style={{ fontSize: 18, lineHeight: 24, marginTop: 4 }}>{p.title}</T>
                <T v="caption" muted style={{ fontSize: 15, lineHeight: 21 }}>{p.body}</T>
              </View>
            </View>
          ) : (
            <View key={p.title} style={{ borderLeftWidth: 3, borderLeftColor: c.accent, paddingLeft: spacing.lg, gap: 4 }}>
              <T v="heading">{p.title}</T>
              <T muted>{p.body}</T>
            </View>
          ),
        )}
      </Stack>
      {note ? (
        <View style={{ marginTop: spacing.lg, borderWidth: 1.5, borderColor: c.accent, borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: spacing.lg, gap: 2 }}>
          <T v="bodyStrong">{note.title}</T>
          <T v="caption" muted>{note.body}</T>
        </View>
      ) : null}
    </Screen>
  );
}
