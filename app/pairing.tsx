// M4. Suggested pairing.
import { router } from 'expo-router';

import { Avatar, Button, Card, Screen, Sim, Stack, T } from '@/components/ui';
import { PAIRING, personById } from '@/data/demo';
import { copy } from '@/lib/copy';
import { services } from '@/services';

export default function Pairing() {
  const a = personById('mia');
  const b = personById('leo');
  const answer = (yes: boolean) => {
    services.vouch.answerPairing(yes);
    router.replace(yes ? '/worked' : '/(tabs)/matchmaker');
  };
  return (
    <Screen
      back
      footer={
        <>
          <Button label={copy.m4.yes} onPress={() => answer(true)} />
          <Button label={copy.m4.no} variant="ghost" onPress={() => answer(false)} />
        </>
      }
    >
      <Stack gap={16}>
        <T v="title">{copy.m4.title}</T>
        <Card>
          <Stack gap={14} style={{ alignItems: 'center' }}>
            <Stack gap={0} style={{ flexDirection: 'row' }}>
              <Avatar id={a?.photos[0]} size={88} />
              <Avatar id={b?.photos[0]} size={88} />
            </Stack>
            <T v="heading" center>{copy.m4.body(PAIRING.a, PAIRING.b)}</T>
          </Stack>
        </Card>
        <Sim>{copy.m4.sim}</Sim>
      </Stack>
    </Screen>
  );
}
