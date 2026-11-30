// The basics: first name, I'm a, I'd like to meet. Three quick inputs, one screen, plus
// a plain explanation of the two checks the real app makes here.
import { router } from 'expo-router';

import { BasicsFields, useBasicsReady } from '@/components/BasicsFields';
import { Button, Card, Screen, Sim, Stack, T, Tick } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services } from '@/services';

export default function About() {
  const ok = useBasicsReady();
  const next = () => {
    services.profile.commitDraft();
    router.push('/signup/friends');
  };
  return (
    <Screen back footer={<Button label={copy.about.cta} disabled={!ok} onPress={next} />}>
      <Stack gap={20}>
        <T v="title">{copy.about.title}</T>
        <BasicsFields />
        <Card>
          <T v="bodyStrong">{copy.about.verifyTitle}</T>
          <Stack gap={8} style={{ marginTop: 10 }}>
            {copy.about.verify.map((v) => <Tick key={v}>{v}</Tick>)}
          </Stack>
          <Sim>{copy.about.verifySim}</Sim>
        </Card>
      </Stack>
    </Screen>
  );
}
