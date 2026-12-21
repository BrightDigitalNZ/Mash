// "Let's get you set up": first name, I'm a, I'd like to meet. The first things asked are
// the obvious ones. Nothing leaves the phone here: the account is made at the end, on the
// mobile number screen, and these answers are saved then.
import { router } from 'expo-router';

import { BasicsFields, useBasicsReady } from '@/components/BasicsFields';
import { Button, Fact, Screen, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services } from '@/services';

export default function About() {
  const ok = useBasicsReady();
  const next = () => {
    services.profile.commitDraft();
    router.push('/signup/age');
  };
  return (
    <Screen back footer={<Button label={copy.about.cta} disabled={!ok} onPress={next} />}>
      <Stack gap={16}>
        <T v="title">{copy.about.title}</T>
        {/* A reason to be here, on the first screen someone fills in. */}
        <Fact {...copy.facts.burnout} compact />
        <BasicsFields />
        {!ok ? <T v="caption" faint>{copy.about.incomplete}</T> : null}
      </Stack>
    </Screen>
  );
}
