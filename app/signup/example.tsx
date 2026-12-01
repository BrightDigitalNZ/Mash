// How it works. Reached two ways. From "I'm single" it shows the single's three steps and
// one made-up intro, face blurred. From the welcome screen's link it shows both sides,
// because that link is for friends as much as for singles. No real member is shown before
// sign-up: the service is curated, not a place to browse.
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ExampleIntro } from '@/components/IntroPager';
import { Button, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { setDoor } from '@/services';
import { spacing } from '@/theme';

function Step({ n, step }: { n: number; step: { title: string; body: string } }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
        <T v="captionStrong" color={c.accentText}>{n}</T>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyStrong">{step.title}</T>
        <T muted>{step.body}</T>
      </View>
    </View>
  );
}

function Label({ children }: { children: string }) {
  const { c } = useTheme();
  return <T v="label" color={c.accent}>{children.toUpperCase()}</T>;
}

export default function HowItWorks() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const singleOnly = from === 'single';
  const e = copy.example;
  const goSingle = () => { setDoor('single'); router.push('/signup/about'); };
  const goFriend = () => { setDoor('friend'); router.push('/introduce'); };

  return (
    <Screen
      back
      footer={
        singleOnly ? (
          <Button label={e.cta} onPress={goSingle} />
        ) : (
          <>
            <Button label={e.single} onPress={goSingle} />
            <Button label={e.friend} variant="secondary" onPress={goFriend} />
          </>
        )
      }
    >
      <Stack gap={18}>
        <T v="title">{e.title}</T>
        {!singleOnly ? <Label>{e.singleLabel}</Label> : null}
        <Step n={1} step={e.steps[0]} />
        <Step n={2} step={e.steps[1]} />
        <ExampleIntro />
        <Step n={3} step={e.steps[2]} />
        {!singleOnly ? (
          <>
            <View style={{ height: spacing.sm }} />
            <Label>{e.friendLabel}</Label>
            {e.friendSteps.map((s, i) => <Step key={s.title} n={i + 1} step={s} />)}
          </>
        ) : null}
      </Stack>
    </Screen>
  );
}
