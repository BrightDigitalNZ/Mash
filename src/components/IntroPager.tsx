// Intros as a sideways pager of cards with dots. Paging is allowed; deciding is always
// done with buttons. On every card the photo sits on top and the words sit below it, so
// text never covers a face. ExampleIntro is the made-up card shown before sign-up.

import { type ReactNode, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { Dots, Photo, Pill, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, usePerson } from '@/services';
import { PHONE_WIDTH, radius, spacing } from '@/theme';

export type PagerItem = { id: string; personId: string; viaMatchmaker: string; chain?: string };

type Props = { items: PagerItem[]; isLocked?: (item: PagerItem) => boolean; index: number; onIndexChange: (i: number) => void; onOpen?: (item: PagerItem) => void };

export function IntroPager({ items, isLocked, index, onIndexChange, onOpen }: Props) {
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
            {isLocked?.(item) ? <LockedCard item={item} /> : <IntroCard item={item} onOpen={onOpen} />}
          </View>
        ))}
      </ScrollView>
      {items.length > 1 ? (
        <View style={{ marginTop: spacing.md }}>
          <Dots count={items.length} index={Math.min(index, Math.max(0, items.length - 1))} />
        </View>
      ) : null}
    </View>
  );
}

// The introducer's reason for the pair. In the demo it is picked per person from the same
// reasons a friend can tap, never "just a hunch".
function demoWhy(personId: string) {
  const options = copy.m1.whys.slice(0, 3);
  const n = [...personId].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return options[n % options.length].label;
}

// Photo on top, words underneath.
function CardShell({ photoId, blur, chip, aspect, children }: { photoId: string; blur?: boolean; chip?: string; aspect: number; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.card }}>
      <View>
        <Photo id={photoId} radiusValue={0} style={{ aspectRatio: aspect }} blur={blur} />
        {chip ? (
          <View style={{ position: 'absolute', top: 12, left: 12 }}>
            <View style={{ backgroundColor: c.overlay, borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 14 }}>
              <T v="captionStrong">{chip}</T>
            </View>
          </View>
        ) : null}
      </View>
      <View style={{ padding: spacing.lg, gap: 8 }}>{children}</View>
    </View>
  );
}

function IntroCard({ item, onOpen }: { item: PagerItem; onOpen?: (item: PagerItem) => void }) {
  const person = usePerson(item.personId);
  if (!person) return null;
  const line = services.vouch.pinnedFor(person.id)[0]?.line ?? '';
  const pill = item.chain ?? `Introduced by ${item.viaMatchmaker}`;
  const label = `${person.firstName}, ${person.age}. ${pill}. ${copy.intros.seeProfile}`;

  const card = (
    <CardShell photoId={person.photos[0]} aspect={1.32}>
      <T v="heading">{person.firstName}, {person.age}</T>
      <T v="quote" numberOfLines={3}>“{line}”</T>
      <T v="captionStrong" muted>{copy.intros.why(demoWhy(person.id))}</T>
      <Pill label={pill} small />
    </CardShell>
  );

  if (!onOpen) return <View accessible accessibilityLabel={label}>{card}</View>;
  return (
    <Pressable onPress={() => onOpen(item)} accessibilityRole="button" accessibilityLabel={label}>
      {card}
    </Pressable>
  );
}

// An intro before the tester has joined. It shows the line and which of the tester's own
// friends it came through. The person's name and face stay hidden.
function LockedCard({ item }: { item: PagerItem }) {
  const person = usePerson(item.personId);
  if (!person) return null;
  const line = services.vouch.pinnedFor(person.id)[0]?.line ?? '';
  return (
    <View accessible accessibilityLabel={`${person.age}, ${person.city}. ${line} ${copy.intros.paywallPill(item.viaMatchmaker)}. ${copy.intros.paywallChip}.`}>
      <CardShell photoId={person.photos[0]} blur chip={copy.intros.paywallChip} aspect={1.25}>
        <T v="captionStrong" muted>{person.age}, {person.city}</T>
        <T v="quote" numberOfLines={3}>“{line}”</T>
        <Pill label={copy.intros.paywallPill(item.viaMatchmaker)} small />
      </CardShell>
    </View>
  );
}

// A made-up intro with the face blurred, to show the format. It is not a member: Crux is
// curated, and nobody is shown to anyone before they are introduced.
export function ExampleIntro() {
  const e = copy.example;
  return (
    <View accessible accessibilityLabel={`${e.tag}. ${e.name}. ${e.line} ${e.by}, ${e.how}.`}>
      <CardShell photoId="jordan-1" blur chip={e.tag} aspect={2.1}>
        <T v="heading">{e.name}</T>
        <T v="quote">“{e.line}”</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Pill label={e.by} small />
          <T v="caption" muted>{e.how}</T>
        </View>
      </CardShell>
    </View>
  );
}
