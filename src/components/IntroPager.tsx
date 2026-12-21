// Intros as a sideways pager of cards with dots. Paging is allowed; deciding is always
// done with buttons. On every card the photo sits on top and the words sit below it, so
// text never covers a face. ExampleIntro is the made-up card shown before sign-up.

import { type ComponentRef, type ReactNode, useRef, useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { Photo, Pill, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, usePerson, useIntroMeta } from '@/services';
import { PHONE_WIDTH, radius, spacing } from '@/theme';

export type PagerItem = { id: string; personId: string; viaMatchmaker: string; chain?: string };

type Props = { items: PagerItem[]; isLocked?: (item: PagerItem) => boolean; index: number; onIndexChange: (i: number) => void; onOpen?: (item: PagerItem) => void; height: number };

// How much of the next card shows at the right edge, so it is obvious there is more to
// swipe to, and the space between cards.
const PEEK = 32;
const GAP = 10;
const INSET = spacing.xl;

// The cards sit in a sideways strip. Each one is as tall as the space it is given, so the
// buttons under it never fall off the bottom of a short screen: the photo shrinks instead.
export function IntroPager({ items, isLocked, index, onIndexChange, onOpen, height }: Props) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const [pageW, setPageW] = useState(Math.min(width, PHONE_WIDTH));
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const many = items.length > 1;
  // One step of the strip. With one card there is nothing to peek at, so it fills the width.
  const step = many ? pageW - INSET - PEEK : pageW;
  const cardW = many ? step - INSET - GAP : pageW - INSET * 2;
  const counterH = many ? 40 : 0;
  const cardH = Math.max(150, height - counterH);
  const compact = cardH < 300;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / step);
    const clamped = Math.max(0, Math.min(items.length - 1, i));
    if (clamped !== index) onIndexChange(clamped);
  };
  const go = (i: number) => {
    const to = Math.max(0, Math.min(items.length - 1, i));
    ref.current?.scrollTo({ x: to * step, animated: true });
    onIndexChange(to);
  };
  const at = Math.min(index, Math.max(0, items.length - 1));

  return (
    <View onLayout={(e) => setPageW(e.nativeEvent.layout.width)}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScrollEndDrag={onScroll} onScroll={onScroll} scrollEventThrottle={64} decelerationRate="fast" snapToInterval={step} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingRight: many ? pageW - step : 0 }}>
        {items.map((item) => (
          <View key={item.id} style={{ width: step, paddingLeft: INSET, paddingRight: many ? GAP : INSET }}>
            <View style={{ width: cardW }}>
              {isLocked?.(item) ? <LockedCard item={item} height={cardH} compact={compact} /> : <IntroCard item={item} onOpen={onOpen} height={cardH} compact={compact} />}
            </View>
          </View>
        ))}
      </ScrollView>
      {many ? (
        <View style={{ height: counterH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: INSET }}>
          <Pressable onPress={() => go(at - 1)} disabled={at === 0} accessibilityRole="button" accessibilityLabel={copy.intros.previous} hitSlop={8} style={{ minWidth: 76, height: 32, justifyContent: 'center', opacity: at === 0 ? 0 : 1 }}>
            <T v="captionStrong" muted>‹ {copy.intros.prevShort}</T>
          </Pressable>
          <T v="captionStrong" muted>{copy.intros.counter(at + 1, items.length)}</T>
          <Pressable onPress={() => go(at + 1)} disabled={at === items.length - 1} accessibilityRole="button" accessibilityLabel={copy.intros.next} hitSlop={8} style={{ minWidth: 76, height: 32, borderRadius: radius.pill, borderWidth: 1.5, borderColor: c.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, opacity: at === items.length - 1 ? 0 : 1 }}>
            <T v="captionStrong" color={c.accent}>{copy.intros.nextShort} ›</T>
          </Pressable>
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

// Photo on top, words underneath. With a height, the card is exactly that tall and the photo
// takes whatever the words leave. Without one, the photo keeps a fixed shape.
function CardShell({ photoId, blur, chip, aspect, height, children }: { photoId?: string; blur?: boolean; chip?: string; aspect?: number; height?: number; children: ReactNode }) {
  const { c } = useTheme();
  const chipView = chip ? (
    <View style={{ position: 'absolute', top: 12, left: 12 }}>
      <View style={{ backgroundColor: c.overlay, borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 14 }}>
        <T v="captionStrong">{chip}</T>
      </View>
    </View>
  ) : null;
  if (height) {
    return (
      <View style={{ height, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.card }}>
        <View style={{ flex: 1, minHeight: 64 }}>
          {photoId ? <Photo id={photoId} radiusValue={0} blur={blur} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} /> : <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.field, alignItems: 'center', justifyContent: 'center' }}><T v="display" faint>?</T></View>}
          {chipView}
        </View>
        <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: 6 }}>{children}</View>
      </View>
    );
  }
  return (
    <View style={{ borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.card }}>
      <View>
        <Photo id={photoId ?? 'hero'} radiusValue={0} style={{ aspectRatio: aspect }} blur={blur} />
        {chipView}
      </View>
      <View style={{ padding: spacing.lg, gap: 8 }}>{children}</View>
    </View>
  );
}

function IntroCard({ item, onOpen, height, compact }: { item: PagerItem; onOpen?: (item: PagerItem) => void; height: number; compact: boolean }) {
  const person = usePerson(item.personId);
  if (!person) return null;
  const meta = useIntroMeta()[item.id];
  const line = services.vouch.pinnedFor(person.id)[0]?.line ?? (LIVE ? person.blurb : '');
  const why = LIVE ? meta?.why ?? '' : demoWhy(person.id);
  const pill = item.chain ?? `Introduced by ${item.viaMatchmaker}`;
  const label = `${person.firstName}, ${person.age}. ${pill}. ${copy.intros.seeProfile}`;

  const card = (
    <CardShell photoId={person.photos[0]} height={height}>
      <T v="heading" numberOfLines={1}>{person.firstName}, {person.age}</T>
      {line ? <T v="quote" numberOfLines={compact ? 1 : 2}>“{line}”</T> : null}
      {compact || !why ? null : <T v="captionStrong" muted numberOfLines={1}>{copy.intros.why(why)}</T>}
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
function LockedCard({ item, height, compact }: { item: PagerItem; height: number; compact: boolean }) {
  const person = usePerson(item.personId);
  const meta = useIntroMeta()[item.id];
  if (!person) return null;
  // Live: the server has sent no name, no photo and nobody's words about this person.
  const line = LIVE ? meta?.why ?? copy.intros.lockedLine : services.vouch.pinnedFor(person.id)[0]?.line ?? '';
  return (
    <View accessible accessibilityLabel={`${[person.age, person.city].filter(Boolean).join(', ')}. ${line} ${copy.intros.paywallPill(item.viaMatchmaker)}. ${copy.intros.paywallChip}.`}>
      <CardShell photoId={person.photos[0]} blur chip={copy.intros.paywallChip} height={height}>
        <T v="captionStrong" muted>{[person.age, person.city].filter(Boolean).join(', ')}</T>
        <T v="quote" numberOfLines={compact ? 1 : 2}>“{line}”</T>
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
