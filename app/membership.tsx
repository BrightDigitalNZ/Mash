// I4. Membership. Shown before names and faces are revealed. No payment is taken.
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, View } from 'react-native';
import { useEffect, useState } from 'react';

import { LAUNCH_MEMBERS, PRICE_LABEL, REGULAR_PRICE_LABEL } from '../config';
import { Button, Card, Screen, Sheet, Stack, T, TextLink, Tick, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, useMembership } from '@/services';

export default function Membership() {
  const { c } = useTheme();
  const { introId } = useLocalSearchParams<{ introId?: string }>();
  const membership = useMembership();
  const [sheet, setSheet] = useState(false);

  const proceed = async () => {
    // In the live app nothing unlocks until the payment is recorded, so just go back.
    if (!introId || LIVE) { router.replace('/(tabs)/intros'); return; }
    const { match } = await services.intros.sayHi(introId);
    if (match) router.replace(`/match/${match.id}`);
    else router.replace('/(tabs)/intros');
  };
  const pay = async () => {
    try {
      const m = await services.billing.pay();
      if (LIVE && m.checkoutUrl) { Linking.openURL(m.checkoutUrl).catch(() => {}); return; }
    } catch { /* fall through to the note */ }
    setSheet(true);
  };

  useEffect(() => {
    if (membership.status === 'paid') proceed();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (membership.status === 'paid' && !sheet) return null;

  return (
    <Screen
      back
      footer={
        <>
          <Button label={copy.membership.pay(PRICE_LABEL)} onPress={pay} />
          <Button label={copy.membership.notNow} variant="ghost" onPress={() => { services.billing.notNow(); if (router.canGoBack()) router.back(); else router.replace('/(tabs)/intros'); }} />
        </>
      }
    >
      <Stack gap={16}>
        <Wordmark size={28} />
        <T v="title">{copy.membership.title}</T>
        <Card>
          <T v="label" color={c.accent}>{copy.membership.launch.toUpperCase()}</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
            <T v="display">{PRICE_LABEL}</T>
            <T v="heading" faint style={{ textDecorationLine: 'line-through' }}>{REGULAR_PRICE_LABEL}</T>
          </View>
          <T v="heading" style={{ marginTop: 2 }}>{copy.membership.promise}</T>
          <T v="captionStrong" color={c.accent} style={{ marginTop: 8 }}>{copy.membership.launchNote(LAUNCH_MEMBERS, REGULAR_PRICE_LABEL)}</T>
          <T v="caption" style={{ marginTop: 8 }}>{copy.offer.refund(PRICE_LABEL)}</T>
          <T v="caption" muted style={{ marginTop: 6 }}>{copy.membership.firstFree}</T>
          <T muted style={{ marginTop: 8 }}>{copy.membership.price()}</T>
        </Card>
        <TextLink label={copy.membership.guaranteeLink} onPress={() => router.push('/guarantee')} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20 }}>
          <TextLink label={copy.membership.terms} muted onPress={() => router.push('/terms')} />
          <TextLink label={copy.membership.privacy} muted onPress={() => router.push('/privacy')} />
        </View>
        <Stack gap={10}>{copy.membership.ticks.map((t) => <Tick key={t}>{t}</Tick>)}</Stack>
      </Stack>
      <Sheet visible={sheet} title={LIVE ? copy.membership.soonTitle : copy.membership.simTitle} body={LIVE ? copy.membership.soonBody : copy.membership.simBody} cta={copy.membership.simCta} onClose={() => { setSheet(false); proceed(); }} />
    </Screen>
  );
}
