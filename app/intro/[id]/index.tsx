// I2. Full profile. Also "how others see you" when id is "you".
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { PhotoZoom } from '@/components/PhotoZoom';
import { ReportSheet } from '@/components/ReportSheet';
import { Button, Card, Chip, Photo, Pill, Row, Screen, Stack, T, VouchCard, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, useIntros, useIsLocked, usePerson } from '@/services';
import { reportIntro } from '@/services/live';
import { spacing } from '@/theme';
import type { DealBreakers } from '@/types';

const DB_LABEL: Record<keyof DealBreakers, (v: string | number) => string> = {
  heightCm: (v) => `${v} cm`,
  lookingFor: (v) => `${v}`,
  hasChildren: (v) => (v === 'No' ? 'No children' : `Children: ${v}`),
  wantsChildren: (v) => `Wants children: ${v}`,
  smokes: (v) => (v === 'No' ? "Doesn't smoke" : `Smokes: ${v}`),
  drinks: (v) => `Drinks: ${v}`,
  job: (v) => `${v}`,
};

export default function FullProfile() {
  const { c } = useTheme();
  const [report, setReport] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const { id } = useLocalSearchParams<{ id: string }>();
  const intros = useIntros();
  const intro = intros.find((i) => i.id === id);
  const personId = id === 'you' ? 'you' : intro?.personId;
  const person = usePerson(personId);
  const isLocked = useIsLocked();
  // Names and faces are for members, plus the one free intro. Anything else goes to membership.
  if (id !== 'you' && id && isLocked(id)) return <Redirect href="/membership" />;
  if (!person) return <Screen back><T muted>Not found.</T></Screen>;
  const vouches = services.vouch.pinnedFor(person.id);
  const chips = (Object.keys(person.dealBreakers) as (keyof DealBreakers)[]).filter((k) => person.dealBreakers[k] !== undefined).map((k) => DB_LABEL[k](person.dealBreakers[k] as string | number));
  const e = person.extras;
  const isYou = id === 'you';

  const sayHi = async () => {
    if (!intro) return;
    try {
      const { match } = await services.intros.sayHi(intro.id);
      if (match) router.replace(`/match/${match.id}`);
      else router.replace('/(tabs)/intros');
    } catch { router.replace('/(tabs)/intros'); }
  };

  return (
    <View style={{ flex: 1 }}>
    <Screen padded={false} back footer={isYou ? undefined : <Button label={copy.profileView.sayHiTo(person.firstName)} onPress={sayHi} />}>
      {person.photos.length === 0 ? <View style={{ paddingHorizontal: spacing.xl }}><Card><T muted>{copy.profileView.noPhotos}</T></Card></View> : null}
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
        {person.photos.map((p, i) => (
          <View key={p} style={{ width: 390, maxWidth: '100%', paddingHorizontal: spacing.xl }}>
            <Pressable onPress={() => setZoom(p)} accessibilityRole="button" accessibilityLabel={copy.zoom.open(person.firstName, i + 1)}>
              <Photo id={p} label={`${person.firstName}, photo ${i + 1}`} />
              <View style={{ position: 'absolute', right: 10, bottom: 10, backgroundColor: c.overlay, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}><T v="caption">{copy.zoom.tag}</T></View>
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <Stack gap={22} style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xxl }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="title">{person.firstName}, {person.age}</T>
          {!isYou && person.mutualFriends ? <T v="captionStrong" muted>{copy.profileView.mutual(person.mutualFriends)}</T> : null}
        </Row>
        {person.city ? <T v="caption" muted>{person.city}</T> : null}
        {intro?.chain ? <Pill label={intro.chain} small /> : null}
        {vouches.map((v) => <VouchCard key={v.id} name={v.matchmakerFirstName} how={v.howTheyKnow} line={v.line} />)}
        {person.blurb ? <Card><T>{person.blurb}</T></Card> : null}
        {chips.length ? <Row wrap>{chips.map((x) => <Chip key={x} label={x} />)}</Row> : null}
        {e.prompts?.filter((p) => p.answer).map((p) => (
          <Card key={p.question}>
            <T v="captionStrong" muted>{p.question}</T>
            <T v="quote" style={{ marginTop: 4 }}>{p.answer}</T>
          </Card>
        ))}
        {e.interests?.length ? <Row wrap>{e.interests.map((x) => <Chip key={x} label={x} />)}</Row> : null}
        {e.voiceIntro ? <Card><T v="bodyStrong">▶  Voice intro, {e.voiceIntro.seconds}s</T><T v="caption" faint>Simulated in the prototype.</T></Card> : null}
        {[['Job', e.job], ['Height', e.height], ['Education', e.education], ['Pets', e.pets], ['Languages', e.languages?.join(', ')], ['Religion', e.religion], ['Politics', e.politics], ['Star sign', e.starSign], ['Music', e.music]].filter(([, v]) => v).map(([k, v]) => (
          <Row key={k as string} style={{ justifyContent: 'space-between' }}>
            <T v="caption" muted>{k}</T>
            <T v="caption">{v}</T>
          </Row>
        ))}
        <View style={{ height: 1, backgroundColor: c.border }} />
        {!isYou && intro ? (
          <Pressable onPress={() => setReport(true)} accessibilityRole="button" accessibilityLabel={copy.report.open} hitSlop={10} style={{ alignSelf: 'center' }}>
            <T v="captionStrong" muted>{copy.report.title(person.firstName)}</T>
          </Pressable>
        ) : null}
      </Stack>
    </Screen>
    {!isYou && intro ? (
      <ReportSheet visible={report} name={person.firstName} via={intro.viaMatchmaker} onCancel={() => setReport(false)} onDone={(reason) => { setReport(false); if (LIVE) reportIntro(intro.id, reason); else services.intros.decline(intro.id); router.replace('/(tabs)/intros'); }} />
    ) : null}
    <PhotoZoom id={zoom} onClose={() => setZoom(null)} />
    </View>
  );
}
