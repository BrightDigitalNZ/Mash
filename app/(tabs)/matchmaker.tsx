// M3. The Friends tab: people the tester has introduced. Status only, never who a friend was matched with.
import { useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';

import { Avatar, Button, Card, Photo, Row, Screen, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { sync } from '@/services/live';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { usePairingDecision, useVouchedFriends } from '@/services';

export default function VouchTab() {
  useFocusEffect(useCallback(() => { if (LIVE) sync().catch(() => {}); }, []));
  const { c } = useTheme();
  const friends = useVouchedFriends();
  const pairing = usePairingDecision();
  return (
    <Screen footer={<Button label={friends.length ? copy.m3.cta : copy.m3.first} onPress={() => router.push('/introduce')} />}>
      <Wordmark size={28} />
      <T v="title" style={{ marginTop: 16 }}>{copy.m3.title}</T>
      <Stack style={{ marginTop: 16 }}>
        {friends.length === 0 ? <Photo id="scene-friends" style={{ aspectRatio: 1.25 }} /> : null}
        {friends.length === 0 ? <Card><T muted>{copy.m3.empty}</T></Card> : null}
        {friends.map((f) => (
          <Card key={f.id}>
            <Row gap={14}>
              <Avatar initial={f.firstName[0] ?? '?'} size={44} />
              <Stack gap={2} style={{ flex: 1 }}>
                <T v="bodyStrong">{f.firstName || copy.m3.notJoined}</T>
                <T v="caption" muted numberOfLines={1}>“{f.line}”</T>
                <T v="caption" muted>{copy.m3.picks((f.picks ?? []).length)}</T>
              </Stack>
              <T v="captionStrong" color={f.status === 'live' ? c.success : c.textMuted}>{copy.m3.status[f.status]}</T>
            </Row>
          </Card>
        ))}
        {!LIVE && friends.length && pairing !== 'yes' ? (
          <Card onPress={() => router.push('/pairing')} accessibilityLabel={copy.m4.title} style={{ borderWidth: 1, borderColor: c.accent }}>
            <T v="bodyStrong">{copy.m4.title}</T>
            <T v="caption" muted style={{ marginTop: 4 }}>{copy.m3.pairingCard}</T>
          </Card>
        ) : null}
        {pairing === 'yes' ? (
          <Card onPress={() => router.push('/worked')} accessibilityLabel={copy.m5.title}>
            <T v="bodyStrong">{copy.m5.title}</T>
            <T v="caption" muted style={{ marginTop: 4 }}>{copy.m3.workedCard}</T>
          </Card>
        ) : null}
        <T v="caption" faint>{copy.m3.note}</T>
      </Stack>
    </Screen>
  );
}
