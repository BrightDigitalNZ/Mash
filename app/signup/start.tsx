// S1. Let's get you started.
import { router } from 'expo-router';

import { Button, Field, Screen, Sim, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services } from '@/services';

export default function Start() {
  return (
    <Screen back step="Step 1 of 4" footer={<Button label={copy.start.cta} onPress={async () => { await services.auth.startWithPhone('+61 412 345 678', '14 / 03 / 1993'); router.push('/signup/selfie'); }} />}>
      <Stack gap={16}>
        <T v="title">{copy.start.title}</T>
        <Field label={copy.start.mobile} value="+61 412 345 678" editable={false} />
        <Field label={copy.start.dob} value="14 / 03 / 1993" editable={false} />
        <T v="caption" muted>{copy.start.note}</T>
        <Sim>{copy.start.sim}</Sim>
      </Stack>
    </Screen>
  );
}
