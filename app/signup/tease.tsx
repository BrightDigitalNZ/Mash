// The tease. Two taps, then this week's three intros with the faces blurred. It shows what
// Crux is (people introduced by friends) before asking for anything.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { IntroPager } from '@/components/IntroPager';
import { Button, Chip, FadeIn, Row, Screen, Sim, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';
import { spacing } from '@/theme';
import type { Gender, WantsToMeet } from '@/types';

const GENDERS: { v: Gender; l: string }[] = [{ v: 'woman', l: 'Woman' }, { v: 'man', l: 'Man' }, { v: 'non-binary', l: 'Non-binary' }];
const WANTS: { v: WantsToMeet; l: string }[] = [{ v: 'women', l: 'Women' }, { v: 'men', l: 'Men' }, { v: 'everyone', l: 'Everyone' }];

export default function Tease() {
  const d = useDraft();
  const [index, setIndex] = useState(0);
  const ready = !!d.gender && !!d.wantsToMeet;
  const items = useMemo(() => (d.gender && d.wantsToMeet ? services.intros.preview({ gender: d.gender, wantsToMeet: d.wantsToMeet }) : []), [d.gender, d.wantsToMeet]);

  return (
    <Screen back padded={false} footer={<Button label={copy.tease.cta} disabled={!ready} onPress={() => router.push('/signup/friends')} />}>
      <Stack gap={12} style={{ paddingHorizontal: spacing.xl }}>
        <T v="title">{copy.tease.title}</T>
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.tease.iAm}</T>
          <Row wrap>{GENDERS.map((g) => <Chip key={g.v} label={g.l} selected={d.gender === g.v} onPress={() => { setIndex(0); services.profile.updateDraft({ gender: g.v }); }} />)}</Row>
        </Stack>
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.tease.wants}</T>
          <Row wrap>{WANTS.map((w) => <Chip key={w.v} label={w.l} selected={d.wantsToMeet === w.v} onPress={() => { setIndex(0); services.profile.updateDraft({ wantsToMeet: w.v }); }} />)}</Row>
        </Stack>
        {!ready ? <T muted>{copy.tease.pick}</T> : null}
      </Stack>

      {ready ? (
        <FadeIn key={`${d.gender}-${d.wantsToMeet}`} style={{ marginTop: spacing.lg }}>
          <View style={{ paddingHorizontal: spacing.xl, gap: 6, marginBottom: spacing.md }}>
            <T v="heading">{copy.tease.heading}</T>
            <T muted>{copy.tease.body}</T>
          </View>
          <IntroPager items={items} blurred compact index={index} onIndexChange={setIndex} />
        </FadeIn>
      ) : null}

      <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
        <Sim>{copy.tease.verify}</Sim>
      </View>
    </Screen>
  );
}
