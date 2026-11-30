// This week's intros as a sideways pager of cards with dots. Paging is allowed; deciding
// is always done with buttons. With `blurred`, faces are hidden: the tease before sign-up.

import { useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { Dots, Photo, Pill, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, usePerson } from '@/services';
import { PHONE_WIDTH, radius, spacing } from '@/theme';

export type PagerItem = { id: string; personId: string; viaMatchmaker: string; chain?: string };

type Props = { items: PagerItem[]; blurred?: boolean; compact?: boolean; index: number; onIndexChange: (i: number) => void; onOpen?: (item: PagerItem) => void };

export function IntroPager({ items, blurred, compact, index, onIndexChange, onOpen }: Props) {
  const { width } = useWindowDimensions();
  const [pageW, setPageW] = useState(Math.min(width, PHONE_WIDTH));

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / pageW);
    const clamped = Math.max(0, Math.min(items.length - 1, i));
    if (clamped !== index) onIndexChange(clamped);
  };

  return (
    <View onLayout={(e) => setPageW(e.nativeEvent.layout.width)}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScrollEndDrag={onScroll} onScroll={onScroll} scrollEventThrottle={64} decelerationRate="fast" snapToInterval={pageW} style={{ flexGrow: 0 }}>
        {items.map((item) => (
          <View key={item.id} style={{ width: pageW, paddingHorizontal: spacing.xl }}>
            <IntroCard item={item} blurred={blurred} compact={compact} onOpen={onOpen} />
          </View>
        ))}
      </ScrollView>
      <View style={{ marginTop: spacing.md }}>
        <Dots count={items.length} index={Math.min(index, Math.max(0, items.length - 1))} />
      </View>
    </View>
  );
}

function IntroCard({ item, blurred, compact, onOpen }: { item: PagerItem; blurred?: boolean; compact?: boolean; onOpen?: (item: PagerItem) => void }) {
  const { c } = useTheme();
  const person = usePerson(item.personId);
  if (!person) return null;
  const line = services.vouch.pinnedFor(person.id)[0]?.line ?? '';
  const pill = item.chain ?? `Introduced by ${item.viaMatchmaker}`;
  const label = blurred
    ? `${person.firstName}, ${person.age}. ${pill}. ${copy.tease.locked}.`
    : `${person.firstName}, ${person.age}. ${pill}. ${copy.intros.seeProfile}`;

  const card = (
    <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.card }}>
      <Photo id={person.photos[0]} radiusValue={0} style={{ aspectRatio: compact ? 1.12 : 0.9 }} blur={blurred} />
      {blurred ? (
        <View style={{ position: 'absolute', top: 14, left: 14, right: 14, alignItems: 'center' }}>
          <View style={{ backgroundColor: c.overlay, borderRadius: radius.pill, paddingVertical: 7, paddingHorizontal: 14 }}>
            <T v="captionStrong">{copy.tease.locked}</T>
          </View>
        </View>
      ) : null}
      <View style={{ padding: spacing.lg, gap: 8, position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: c.overlay, borderRadius: radius.lg }}>
        <T v="heading">{person.firstName}, {person.age}</T>
        <T v="quote" numberOfLines={compact ? 2 : 3}>“{line}”</T>
        <Pill label={pill} small />
      </View>
    </View>
  );

  if (!onOpen) return <View accessible accessibilityLabel={label}>{card}</View>;
  return (
    <Pressable onPress={() => onOpen(item)} accessibilityRole="button" accessibilityLabel={label}>
      {card}
    </Pressable>
  );
}
