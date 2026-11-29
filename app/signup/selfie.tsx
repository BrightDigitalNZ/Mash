// S2. Quick selfie check. Simulated: no camera, no permission prompt.
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Screen, Sim, Stack, T, Tick, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useSelfieChecked } from '@/services';

export default function Selfie() {
  const { c } = useTheme();
  const already = useSelfieChecked();
  const [state, setState] = useState<'idle' | 'checking' | 'done'>(already ? 'done' : 'idle');

  const take = async () => {
    setState('checking');
    await services.auth.selfieCheck();
    setState('done');
  };

  return (
    <Screen
      back
      step="Step 2 of 4"
      footer={state === 'done' ? <Button label={copy.selfie.next} onPress={() => router.push('/signup/profile')} /> : <Button label={copy.selfie.cta} onPress={take} loading={state === 'checking'} />}
    >
      <Stack gap={16}>
        <T v="title">{copy.selfie.title}</T>
        <T muted>{copy.selfie.body}</T>
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <View style={{ width: 200, height: 260, borderRadius: 130, borderWidth: 2, borderStyle: 'dashed', borderColor: state === 'done' ? c.success : c.border, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}>
            <T v="display" color={state === 'done' ? c.success : c.textFaint}>{state === 'done' ? '✓' : '◎'}</T>
            {state === 'done' ? <T v="captionStrong" muted>{copy.selfie.done}</T> : null}
          </View>
        </View>
        <Tick>Good light, face the camera</Tick>
        <Tick>Never shown on your profile</Tick>
        <Sim>{copy.selfie.sim}</Sim>
      </Stack>
    </Screen>
  );
}
