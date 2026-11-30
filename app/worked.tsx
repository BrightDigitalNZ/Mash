// M5. Your vouch worked. Only in the demo path where both agreed to tell the matchmaker.
import { router } from 'expo-router';

import { Avatar, Button, Card, Photo, Screen, Stack, T, Wordmark } from '@/components/ui';
import { PAIRING, personById } from '@/data/demo';
import { copy } from '@/lib/copy';

export default function Worked() {
  const a = personById('mia');
  const b = personById('leo');
  return (
    <Screen
      footer={
        <>
          <Button label={copy.m5.cta} onPress={() => router.replace('/vouch')} />
          <Button label={copy.m5.done} variant="ghost" onPress={() => router.replace('/(tabs)/matchmaker')} />
        </>
      }
    >
      <Stack gap={16}>
        <Wordmark size={28} />
        <T v="title">{copy.m5.title}</T>
        <T muted>{copy.m5.body(PAIRING.a, PAIRING.b)}</T>
        <Photo id="scene-date" style={{ aspectRatio: 1.15 }} />
        <Card>
          <Stack gap={12} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Stack gap={0} style={{ flexDirection: 'row' }}>
              <Avatar id={a?.photos[0]} size={52} />
              <Avatar id={b?.photos[0]} size={52} />
            </Stack>
            <T v="caption" muted style={{ flex: 1 }}>They both agreed to tell you. That is the only reason you are seeing this.</T>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
