// M2. What your friend sees. Opened from the invite link, or as a preview right after M1.
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Screen, Sim, Stack, T, VouchCard, Wordmark } from '@/components/ui';
import { VOUCHES_FOR_YOU } from '@/data/demo';
import { copy } from '@/lib/copy';
import { services } from '@/services';

export default function Invite() {
  const p = useLocalSearchParams<{ from?: string; name?: string; how?: string; line?: string; preview?: string }>();
  const preview = p.preview === '1';
  const from = preview ? (p.from ?? 'Priya') : 'Priya';
  const line = preview && p.line ? p.line : VOUCHES_FOR_YOU.priya.line;
  const how = preview && p.how ? p.how : VOUCHES_FOR_YOU.priya.howTheyKnow;

  const accept = () => {
    if (preview) { router.replace('/(tabs)/matchmaker'); return; }
    services.vouch.acceptInvite('Priya');
    router.replace('/signup/profile');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={preview ? 'Done, show me my vouches' : copy.m2.accept} onPress={accept} />
          <Button label={copy.m2.notNow} variant="ghost" onPress={() => (preview ? router.replace('/(tabs)/matchmaker') : router.replace('/'))} />
        </>
      }
    >
      <Stack gap={16}>
        <Wordmark size={32} />
        {preview ? <Sim>This is what {p.name || 'your friend'} will see when they open your invite.</Sim> : null}
        <T v="title">{copy.m2.title(from)}</T>
        <T muted>{copy.m2.body}</T>
        <VouchCard name={from} how={how} line={line} />
        <T v="caption" faint>{copy.m2.note}</T>
      </Stack>
    </Screen>
  );
}
