// I7. Plan a date.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, Card, Chip, Row, Screen, Stack, T, Toggle } from '@/components/ui';
import { DEFAULT_PLAN } from '@/data/demo';
import { copy } from '@/lib/copy';
import { services, useMatch, usePlans, useVouches } from '@/services';

const DAYS = ['Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIMES = ['6:00 pm', '7:00 pm', '8:00 pm', '11:00 am'];
const VENUES = ['The Rose Hotel, Chippendale', 'Bar Totti’s, Surry Hills', 'Bondi Icebergs', 'Carriageworks markets'];

export default function Plan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { match, person } = useMatch(id);
  const existing = usePlans().find((p) => p.matchId === id);
  const vouches = useVouches();
  const friend = vouches.find((v) => v.status === 'approved')?.matchmakerFirstName ?? 'Tom';
  const [day, setDay] = useState(existing?.day ?? DEFAULT_PLAN.day);
  const [time, setTime] = useState(existing?.time ?? DEFAULT_PLAN.time);
  const [venue, setVenue] = useState(existing?.venue ?? DEFAULT_PLAN.venue);
  const [share, setShare] = useState(existing?.shareWithFriend ?? true);
  const [sent, setSent] = useState(!!existing);
  if (!match || !person) return null;

  if (sent) {
    return (
      <Screen back={() => router.replace(`/chat/${match.id}`)} footer={<Button label={copy.plan.afterCta} onPress={() => router.push(`/feedback/${match.id}`)} />}>
        <Stack gap={12}>
          <T v="title">{copy.plan.afterTitle}</T>
          <Card>
            <T v="bodyStrong">{day}, {time}</T>
            <T muted>{venue}</T>
          </Card>
          <T muted>{copy.plan.afterBody}</T>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen back step={copy.chat.plan} footer={<Button label={copy.plan.cta(person.firstName)} onPress={() => { services.chat.planDate({ matchId: match.id, day, time, venue, shareWithFriend: share }); setSent(true); }} />}>
      <Stack gap={16}>
        <T v="title">{copy.plan.title(person.firstName)}</T>
        <Stack gap={8}><T v="captionStrong" muted>{copy.plan.day}</T><Row wrap>{DAYS.map((d) => <Chip key={d} label={d} selected={day === d} onPress={() => setDay(d)} />)}</Row></Stack>
        <Stack gap={8}><T v="captionStrong" muted>{copy.plan.time}</T><Row wrap>{TIMES.map((d) => <Chip key={d} label={d} selected={time === d} onPress={() => setTime(d)} />)}</Row></Stack>
        <Stack gap={8}><T v="captionStrong" muted>{copy.plan.venue}</T><Row wrap>{VENUES.map((d) => <Chip key={d} label={d} selected={venue === d} onPress={() => setVenue(d)} />)}</Row></Stack>
        <Toggle label={copy.plan.share} note={copy.plan.shareNote(friend)} value={share} onValueChange={setShare} />
      </Stack>
    </Screen>
  );
}
