// I1. This week's intros. A sideways strip of cards, one at a time, with the next one
// peeking in and a Next button. Yes and no are buttons, always on screen without scrolling.
// The first intro is free, so a tester sees the whole thing work once. Until they join, every
// other card shows the line and which friend it came through, but no name and no face.
// Before two friends have introduced the tester there is nobody to show: Crux is curated,
// so the tab explains that with the made-up example card.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { ExampleIntro, IntroPager } from '@/components/IntroPager';
import { Button, RoundButton, Row, Screen, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft, useIntros, useIsLive, useMembership, useYou } from '@/services';
import { spacing } from '@/theme';

// The buttons under the card always take the same room, whichever card is showing, so the
// card does not change height as you swipe. On a short screen the two small print lines go,
// so the photo keeps as much room as possible.
const ACTIONS_H = 112;
const ACTIONS_H_SHORT = 88;
const SHORT_SCREEN = 620;

export default function Intros() {
  const you = useYou();
  const draft = useDraft();
  const live = useIsLive();
  const intros = useIntros();
  const paid = useMembership().status === 'paid';
  const [index, setIndex] = useState(0);
  const [areaH, setAreaH] = useState(0);
  const { c } = useTheme();
  const short = useWindowDimensions().height < SHORT_SCREEN;

  useEffect(() => {
    if (live) services.intros.sync();
  }, [live]);

  if (!you || !live) {
    const started = draft.firstName.trim().length > 0 && !!draft.gender && !!draft.wantsToMeet;
    return (
      <Screen footer={<Button label={copy.intros.lockedCta} onPress={() => router.push(started ? '/signup/friends' : '/signup/hook')} />}>
        <Stack gap={12} style={{ paddingTop: spacing.sm }}>
          <Wordmark size={26} />
          <T v="heading">{copy.intros.locked}</T>
          <T muted>{copy.intros.lockedSub}</T>
          <ExampleIntro />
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

  // Nothing on this screen scrolls up and down. The header and the buttons keep their size,
  // and the card takes whatever height is left, so the buttons are always on screen.
  return (
    <Screen scroll={false} padded={false} contentStyle={{ flex: 1, minHeight: 0, paddingBottom: 0 }}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Wordmark size={26} />
          {paid && open.length ? (
            <Pressable onPress={() => router.push('/signup/friends')} accessibilityRole="button" accessibilityLabel={copy.intros.askMore} hitSlop={10}>
              <T v="captionStrong" color={c.accent}>{copy.intros.askMore} ›</T>
            </Pressable>
          ) : null}
        </Row>
        <T v="heading" style={{ marginTop: 10 }}>{!open.length ? copy.intros.empty : lockedCount === open.length ? copy.intros.paywallHeading(open.length) : copy.intros.heading(open.length)}</T>
        {open.length && !short ? <T v="caption" muted style={{ marginTop: 4 }}>{paid ? copy.intros.sub : lockedCount === open.length ? copy.intros.paywallSub : copy.intros.freeSub}</T> : null}
      </View>
      {open.length ? (
        <>
          <View style={{ flex: 1, minHeight: 0, marginTop: short ? spacing.sm : spacing.md, overflow: 'hidden' }} onLayout={(e) => setAreaH(e.nativeEvent.layout.height)}>
            {areaH > 0 ? <IntroPager items={open} isLocked={(item) => locked(item.id)} index={index} onIndexChange={setIndex} onOpen={(item) => router.push(`/intro/${item.id}`)} height={areaH} /> : null}
          </View>
          <View style={{ height: short ? ACTIONS_H_SHORT : ACTIONS_H, justifyContent: 'center', paddingHorizontal: spacing.xl, paddingBottom: short ? 0 : spacing.sm }}>
            {current && locked(current.id) ? (
              <Button label={copy.intros.paywallCta} onPress={() => router.push('/membership')} />
            ) : current ? (
              <>
                <Row gap={spacing.xxl} style={{ justifyContent: 'center' }}>
                  <RoundButton glyph="×" label={copy.intros.notForMe} size={52} onPress={() => router.push(`/intro/${current.id}/pass`)} />
                  <RoundButton glyph="♥" label={copy.intros.sayHi} accent size={52} onPress={() => sayHi(current.id)} />
                </Row>
                {short ? null : <T v="caption" center faint numberOfLines={1} style={{ marginTop: 4, fontSize: 12.5, lineHeight: 16 }}>{copy.intros.privacy(current.viaMatchmaker)}</T>}
              </>
            ) : null}
          </View>
        </>
      ) : (
        <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xl }}>
          <Button label={copy.intros.more} variant="secondary" onPress={() => router.push('/signup/friends')} />
        </View>
      )}
    </Screen>
  );
}
