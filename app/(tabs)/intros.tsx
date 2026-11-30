// I1. This week's intros. A pager of cards with dots. Yes and no are buttons.
// Until the tester joins, each card shows only the friend's line: no name, no face, and
// no name for the friend, so the intro cannot be had by going around Crux.
// Before two friends have introduced the tester there is nobody to show: Crux is curated,
// so the tab explains that with the made-up example card.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { INTROS_PER_WEEK } from '../../config';
import { ExampleIntro, IntroPager } from '@/components/IntroPager';
import { Button, Card, RoundButton, Row, Screen, Stack, T, Wordmark } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft, useIntros, useIsLive, useMembership, useYou } from '@/services';
import { spacing } from '@/theme';

export default function Intros() {
  const you = useYou();
  const draft = useDraft();
  const live = useIsLive();
  const intros = useIntros();
  const paid = useMembership().status === 'paid';
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (live && intros.length === 0) services.intros.ensureWeek();
  }, [live, intros.length]);

  if (!you || !live) {
    const started = draft.firstName.trim().length > 0 && !!draft.gender && !!draft.wantsToMeet;
    return (
      <Screen>
        <Stack gap={14} style={{ paddingTop: spacing.sm }}>
          <Wordmark size={28} />
          <T v="heading">{copy.intros.locked}</T>
          <T muted>{copy.intros.lockedSub}</T>
          <ExampleIntro />
          <Button label={copy.intros.lockedCta} onPress={() => router.push(started ? '/signup/friends' : '/signup/example')} />
        </Stack>
      </Screen>
    );
  }

  const open = intros.filter((i) => i.status === 'new' || i.status === 'saidHi');
  const current = open[Math.min(index, open.length - 1)];
  const sayHi = (introId: string) => {
    const { match } = services.intros.sayHi(introId);
    if (match) router.push(`/match/${match.id}`);
  };

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, gap: 4 }}>
        <Wordmark size={28} />
        {paid ? <T v="caption" muted>{copy.intros.sub}</T> : null}
        <T v="heading">{!open.length ? copy.intros.empty : paid ? copy.intros.heading(Math.min(open.length, INTROS_PER_WEEK)) : copy.intros.paywallHeading(Math.min(open.length, INTROS_PER_WEEK))}</T>
        {!paid && open.length ? <T muted>{copy.intros.paywallSub}</T> : null}
      </View>
      {open.length ? (
        <>
          <View style={{ marginTop: spacing.md }}>
            <IntroPager items={open} locked={!paid} index={index} onIndexChange={setIndex} onOpen={(item) => router.push(`/intro/${item.id}`)} />
          </View>
          {!paid ? (
            <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
              <Button label={copy.intros.paywallCta} onPress={() => router.push('/membership')} />
            </View>
          ) : current ? (
            <Row gap={spacing.xxl} style={{ justifyContent: 'center', marginTop: spacing.lg }}>
              <RoundButton glyph="×" label={copy.intros.notForMe} onPress={() => router.push(`/intro/${current.id}/pass`)} />
              <RoundButton glyph="♥" label={copy.intros.sayHi} accent onPress={() => sayHi(current.id)} />
            </Row>
          ) : null}
        </>
      ) : (
        <Card style={{ margin: spacing.xl }}><T muted>{copy.intros.empty}</T></Card>
      )}
    </Screen>
  );
}
