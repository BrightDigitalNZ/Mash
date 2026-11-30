// I1. This week's intros. A pager of cards with dots. Yes and no are buttons.
// The first intro is free, so a tester sees the whole thing work once. Until they join, every
// other card shows the line and which friend it came through, but no name and no face.
// Before two friends have introduced the tester there is nobody to show: Crux is curated,
// so the tab explains that with the made-up example card.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { ExampleIntro, IntroPager } from '@/components/IntroPager';
import { Button, RoundButton, Row, Screen, Stack, T, Wordmark } from '@/components/ui';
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
    if (live) services.intros.sync();
  }, [live]);

  if (!you || !live) {
    const started = draft.firstName.trim().length > 0 && !!draft.gender && !!draft.wantsToMeet;
    return (
      <Screen>
        <Stack gap={14} style={{ paddingTop: spacing.sm }}>
          <Wordmark size={28} />
          <T v="heading">{copy.intros.locked}</T>
          <T muted>{copy.intros.lockedSub}</T>
          <ExampleIntro />
          <Button label={copy.intros.lockedCta} onPress={() => router.push(started ? '/signup/friends' : '/signup/hook')} />
        </Stack>
      </Screen>
    );
  }

  const open = intros.filter((i) => i.status === 'new' || i.status === 'saidHi');
  const freeId = intros[0]?.id;
  const locked = (id: string) => !paid && id !== freeId;
  const lockedOpen = open.filter((i) => locked(i.id));
  const lockedCount = lockedOpen.length;
  const byFriend = [...new Set(lockedOpen.map((i) => i.viaMatchmaker))].map((name) => ({ name, n: lockedOpen.filter((i) => i.viaMatchmaker === name).length }));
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
        <T v="heading">{!open.length ? copy.intros.empty : lockedCount === open.length ? copy.intros.paywallHeading(open.length) : copy.intros.heading(open.length)}</T>
        {!paid && open.length ? <T muted>{lockedCount === open.length ? copy.intros.paywallSub : copy.intros.freeSub}</T> : null}
      </View>
      {open.length ? (
        <>
          <View style={{ marginTop: spacing.md }}>
            <IntroPager items={open} isLocked={(item) => locked(item.id)} index={index} onIndexChange={setIndex} onOpen={(item) => router.push(`/intro/${item.id}`)} />
          </View>
          {current && locked(current.id) ? (
            <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
              <Button label={copy.intros.paywallCta} onPress={() => router.push('/membership')} />
            </View>
          ) : current ? (
            <>
            <Row gap={spacing.xxl} style={{ justifyContent: 'center', marginTop: spacing.lg }}>
              <RoundButton glyph="×" label={copy.intros.notForMe} onPress={() => router.push(`/intro/${current.id}/pass`)} />
              <RoundButton glyph="♥" label={copy.intros.sayHi} accent onPress={() => sayHi(current.id)} />
            </Row>
            <T v="caption" center faint style={{ marginTop: spacing.md, paddingHorizontal: spacing.lg, fontSize: 13, lineHeight: 18 }}>{copy.intros.privacy(current.viaMatchmaker)}</T>
            </>
          ) : null}
        </>
      ) : null}
      {!paid && lockedCount > 0 && current && !locked(current.id) ? (
        <T v="captionStrong" center muted style={{ marginTop: spacing.lg, paddingHorizontal: spacing.xl }}>{copy.intros.freeMore(byFriend)}</T>
      ) : null}
      {paid || !open.length ? (
        <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl }}>
          <Button label={copy.intros.more} variant="secondary" onPress={() => router.push('/signup/friends')} />
        </View>
      ) : null}
    </Screen>
  );
}
