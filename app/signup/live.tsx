// S7. You're live.
import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Button, FadeIn, Screen, Stack, T, VouchCard, Wordmark } from '@/components/ui';
import { copy } from '@/lib/copy';
import { useApprovedVouches, useYou } from '@/services';

export default function Live() {
  const you = useYou();
  const approved = useApprovedVouches();
  const pinned = approved.filter((v) => v.pinned);
  const show = pinned.length ? pinned : approved.slice(0, 2);
  return (
    <Screen footer={<Button label={copy.live.cta} onPress={() => router.replace('/(tabs)/intros')} />}>
      <Stack gap={16}>
        <Wordmark size={28} />
        <FadeIn>
          <View style={{ alignItems: 'center', gap: 12, paddingVertical: 16 }}>
            <Avatar id={you?.photos[0]} size={96} initial={you?.firstName[0]} />
            <T v="title" center>{copy.live.title}, {you?.firstName}</T>
            <T muted center>{copy.live.body}</T>
          </View>
        </FadeIn>
        {show.map((v, i) => (
          <FadeIn key={v.id} delay={150 + i * 120}>
            <VouchCard name={v.matchmakerFirstName} line={v.line} />
          </FadeIn>
        ))}
      </Stack>
    </Screen>
  );
}
