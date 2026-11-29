// I1. This week's intros. A pager of cards with dots. Yes and no are buttons.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, type ScrollViewInstance, View, useWindowDimensions } from 'react-native';

import { INTROS_PER_WEEK } from '../../config';
import { Button, Card, Dots, Photo, Pill, RoundButton, Row, Screen, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useIntros, useIsLive, useMembership, usePerson, useYou } from '@/services';
import { pinnedVouchesFor } from '@/data/demo';
import { PHONE_WIDTH, radius, spacing } from '@/theme';
import type { Intro } from '@/types';

export default function Intros() {
  const you = useYou();
  const live = useIsLive();
  const intros = useIntros();
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();
  const pageW = Math.min(width, PHONE_WIDTH);
  const cardW = pageW - spacing.xl * 2;
  const scroller = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (live && intros.length === 0) services.intros.ensureWeek();
  }, [live, intros.length]);

  const open = intros.filter((i) => i.status === 'new' || i.status === 'saidHi');

  if (!you || !live) {
    return (
      <Screen>
        <Wordmark size={28} />
        <Stack gap={12} style={{ marginTop: spacing.xl }}>
          <T v="title">{copy.intros.locked}</T>
          <Button label={you ? copy.intros.lockedCta : copy.welcome.single} onPress={() => router.push(you ? '/signup/vouches' : '/signup/start')} />
        </Stack>
      </Screen>
    );
  }

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / pageW);
    if (i !== index) setIndex(Math.max(0, Math.min(open.length - 1, i)));
  };
  const current = open[Math.min(index, open.length - 1)];

  return (
    <Screen padded={false} scroll={false}>
      <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, gap: 4 }}>
        <Wordmark size={28} />
        <T v="caption" muted>{copy.intros.sub}</T>
        <T v="heading">{open.length ? copy.intros.heading(Math.min(open.length, INTROS_PER_WEEK)) : copy.intros.empty}</T>
      </View>
      {open.length ? (
        <>
          <ScrollView ref={scroller} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScrollEndDrag={onScroll} style={{ flexGrow: 0, marginTop: spacing.md }} contentContainerStyle={{ paddingHorizontal: 0 }} decelerationRate="fast" snapToInterval={pageW}>
            {open.map((intro) => (
              <View key={intro.id} style={{ width: pageW, paddingHorizontal: spacing.xl }}>
                <IntroCard intro={intro} width={cardW} />
              </View>
            ))}
          </ScrollView>
          <View style={{ marginTop: spacing.md }}><Dots count={open.length} index={Math.min(index, open.length - 1)} /></View>
          {current ? (
            <Row gap={spacing.xxl} style={{ justifyContent: 'center', marginTop: spacing.lg }}>
              <RoundButton glyph="×" label={copy.intros.notForMe} onPress={() => router.push(`/intro/${current.id}/pass`)} />
              <RoundButton glyph="♥" label={copy.intros.sayHi} accent onPress={() => sayHi(current)} />
            </Row>
          ) : null}
        </>
      ) : (
        <Card style={{ margin: spacing.xl }}><T muted>{copy.intros.empty}</T></Card>
      )}
    </Screen>
  );

  function sayHi(intro: Intro) {
    router.push({ pathname: '/membership', params: { introId: intro.id } });
  }
}

function IntroCard({ intro, width }: { intro: Intro; width: number }) {
  const { c } = useTheme();
  const person = usePerson(intro.personId);
  if (!person) return null;
  const vouch = pinnedVouchesFor(person.id)[0];
  return (
    <Pressable onPress={() => router.push(`/intro/${intro.id}`)} accessibilityRole="button" accessibilityLabel={`${person.firstName}, ${person.age}. ${copy.intros.seeProfile}`} style={{ width }}>
      <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.card }}>
        <Photo id={person.photos[0]} radiusValue={0} style={{ aspectRatio: 0.9 }} />
        <View style={{ padding: spacing.lg, gap: 8, position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: c.overlay, borderRadius: radius.lg }}>
          <T v="heading">{person.firstName}, {person.age}</T>
          <T v="quote" numberOfLines={2}>“{vouch.line}”</T>
          <Pill label={intro.chain ?? `Vouched by ${intro.viaMatchmaker}`} small />
        </View>
      </View>
    </Pressable>
  );
}

export const useMembershipGate = () => useMembership();
