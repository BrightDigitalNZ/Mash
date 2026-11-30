// I8. How was it? Only Crux sees this. Then the end card.
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Screen, Stack, T, Wordmark } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useMatch, usePlans } from '@/services';
import type { DateFeedback } from '@/types';

export default function Feedback() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { match, person } = useMatch(id);
  const plan = usePlans().find((p) => p.matchId === id);
  if (!match) return null;
  const options = copy.feedback.options(person?.gender);
  const answer = (a: DateFeedback) => {
    services.chat.feedback(match.id, a);
    router.replace('/end');
  };
  return (
    <Screen>
      <Wordmark size={28} />
      <Stack gap={12} style={{ marginTop: 16 }}>
        <T v="title">{copy.feedback.title(plan?.day ?? 'it')}</T>
        <T v="caption" muted>{copy.feedback.note}</T>
        <Stack gap={10} style={{ marginTop: 8 }}>
          <Button label={options.loved} variant="secondary" onPress={() => answer('loved')} />
          <Button label={options.nice} variant="secondary" onPress={() => answer('nice')} />
          <Button label={options.wrong} variant="secondary" onPress={() => answer('wrong')} />
        </Stack>
      </Stack>
    </Screen>
  );
}
