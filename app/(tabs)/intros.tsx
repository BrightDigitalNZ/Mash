// I1. This week's intros. A pager of cards with dots. Yes and no are buttons.
// Before two friends have introduced the tester, the same cards show with faces blurred.
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { INTROS_PER_WEEK } from '../../config';
import { IntroPager } from '@/components/IntroPager';
import { Button, Card, RoundButton, Row, Screen, Stack, T, Wordmark } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft, useIntros, useIsLive, useYou } from '@/services';
import { spacing } from '@/theme';

export default function Intros() {
  const you = useYou();
  const draft = useDraft();
  const live = useIsLive();
  const intros = useIntros();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (live && intros.length === 0) services.intros.ensureWeek();
  }, [live, intros.length]);

  const open = intros.filter((i) => i.status === 'new' || i.status === 'saidHi');
  const preview = useMemo(
    () => (!live && draft.gender && draft.wantsToMeet ? services.intros.preview({ gender: draft.gender, wantsToMeet: draft.wantsToMeet }) : []),
    [live, draft.gender, draft.wantsToMeet],
  );

  if (!you || !live) {
    return (
      <Screen padded={false}>
        <Stack gap={12} style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
          <Wordmark size={28} />
          <T v="heading">{copy.intros.locked}</T>
        </Stack>
        {preview.length ? <View style={{ marginTop: spacing.lg }}><IntroPager items={preview} blurred compact index={index} onIndexChange={setIndex} /></View> : null}
        <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl }}>
          <Button label={copy.intros.lockedCta} onPress={() => router.push(preview.length ? '/signup/friends' : '/signup/tease')} />
        </View>
      </Screen>
    );
  }

  const current = open[Math.min(index, open.length - 1)];

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, gap: 4 }}>
        <Wordmark size={28} />
        <T v="caption" muted>{copy.intros.sub}</T>
        <T v="heading">{open.length ? copy.intros.heading(Math.min(open.length, INTROS_PER_WEEK)) : copy.intros.empty}</T>
      </View>
      {open.length ? (
        <>
          <View style={{ marginTop: spacing.md }}>
            <IntroPager items={open} index={index} onIndexChange={setIndex} onOpen={(item) => router.push(`/intro/${item.id}`)} />
          </View>
          {current ? (
            <Row gap={spacing.xxl} style={{ justifyContent: 'center', marginTop: spacing.lg }}>
              <RoundButton glyph="×" label={copy.intros.notForMe} onPress={() => router.push(`/intro/${current.id}/pass`)} />
              <RoundButton glyph="♥" label={copy.intros.sayHi} accent onPress={() => router.push({ pathname: '/membership', params: { introId: current.id } })} />
            </Row>
          ) : null}
        </>
      ) : (
        <Card style={{ margin: spacing.xl }}><T muted>{copy.intros.empty}</T></Card>
      )}
    </Screen>
  );
}
