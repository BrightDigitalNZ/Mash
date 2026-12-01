import { useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';

import { Avatar, Card, Row, Screen, Stack, T, Wordmark } from '@/components/ui';
import { LIVE } from '@/live/api';
import { sync } from '@/services/live';
import { copy } from '@/lib/copy';
import { useIntros, useMatches, usePerson } from '@/services';
import type { Match } from '@/types';

export default function Chats() {
  useFocusEffect(useCallback(() => { if (LIVE) sync().catch(() => {}); }, []));
  const matches = useMatches();
  return (
    <Screen>
      <Wordmark size={26} />
      <T v="title" style={{ marginTop: 16 }}>{copy.chats.title}</T>
      <Stack style={{ marginTop: 16 }}>
        {matches.length === 0 ? <Card><T muted>{copy.chats.empty}</T></Card> : matches.map((m) => <ChatRow key={m.id} match={m} />)}
      </Stack>
    </Screen>
  );
}

function ChatRow({ match }: { match: Match }) {
  const intros = useIntros();
  const intro = intros.find((i) => i.id === match.introId);
  const person = usePerson(intro?.personId);
  if (!person || !intro) return null;
  return (
    <Card onPress={() => router.push(`/chat/${match.id}`)} accessibilityLabel={`Chat with ${person.firstName}`}>
      <Row gap={14}>
        <Avatar id={person.photos[0]} size={48} initial={person.firstName[0]} />
        <Stack gap={2} style={{ flex: 1 }}>
          <T v="bodyStrong">{person.firstName}</T>
          <T v="caption" muted>{copy.chat.via(intro.viaMatchmaker)}</T>
        </Stack>
        <T muted>›</T>
      </Row>
    </Card>
  );
}
