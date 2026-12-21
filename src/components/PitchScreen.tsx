// The one screen between the welcome screen and the first box to fill in. It leads with
// what Nudge does for this person, in two or three plain lines. The worries come after,
// smaller, under "Good to know", so they answer questions rather than raise them.
import { Pressable, View } from 'react-native';

import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { spacing } from '@/theme';

type Props = {
  title: string;
  body: string;
  smallTitle: string;
  small: { title: string; body: string }[];
  cta: string;
  onCta: () => void;
  // A quiet way back in for someone who already has an account.
  signIn?: string;
  onSignIn?: () => void;
  tip?: string;
  example?: string;
  onExample?: () => void;
};

export function PitchScreen({ title, body, smallTitle, small, cta, onCta, signIn, onSignIn, tip, example, onExample }: Props) {
  const { c } = useTheme();
  return (
    <Screen
      back
      footer={
        <>
          <Button label={cta} onPress={onCta} />
          {signIn && onSignIn ? (
            <Pressable onPress={onSignIn} accessibilityRole="link" accessibilityLabel={signIn} hitSlop={10} style={{ alignSelf: 'center', paddingVertical: 6 }}>
              <T v="caption" muted style={{ textDecorationLine: 'underline' }}>{signIn}</T>
            </Pressable>
          ) : null}
        </>
      }
    >
      <Stack gap={14} style={{ marginTop: spacing.sm }}>
        <T v="title">{title}</T>
        <T muted style={{ fontSize: 18, lineHeight: 27 }}>{body}</T>
        {example && onExample ? (
          <Pressable onPress={onExample} accessibilityRole="link" accessibilityLabel={example} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
            <T color={c.accent}>{example}</T>
          </Pressable>
        ) : null}
        {tip ? <T v="caption" muted>{tip}</T> : null}
      </Stack>
      <View style={{ marginTop: spacing.xxl, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: c.border, gap: spacing.md }}>
        <T v="caption" faint>{smallTitle}</T>
        {small.map((p) => (
          <View key={p.title} style={{ gap: 2 }}>
            <T v="caption" style={{ color: c.text }}>{p.title}</T>
            <T v="caption" muted>{p.body}</T>
          </View>
        ))}
      </View>
    </Screen>
  );
}
