// What you get. One made-up example of an intro, face blurred, and three plain lines.
// No real member is shown before sign-up: Crux is curated, not a place to browse.
import { router } from 'expo-router';

import { ExampleIntro } from '@/components/IntroPager';
import { Button, Screen, Stack, T, Tick } from '@/components/ui';
import { copy } from '@/lib/copy';

export default function Example() {
  return (
    <Screen back footer={<Button label={copy.example.cta} onPress={() => router.push('/signup/about')} />}>
      <Stack gap={18}>
        <T v="title">{copy.example.title}</T>
        <ExampleIntro />
        <Stack gap={10}>{copy.example.points.map((p) => <Tick key={p}>{p}</Tick>)}</Stack>
      </Stack>
    </Screen>
  );
}
