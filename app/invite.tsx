// M2. What an introduced single sees when a friend's invite arrives. The link carries the
// friend's name and line; opened without them, it plays a demo invite from Priya.
import { LIVE } from '@/live/api';
import { InviteLive } from '@/live/links';
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Card, Pill, Screen, Stack, T, Wordmark } from '@/components/ui';
import { VOUCHES_FOR_YOU } from '@/data/demo';
import { copy } from '@/lib/copy';
import { useLinkData } from '@/lib/linkData';
import { services } from '@/services';

function InviteDemo() {
  const p = useLinkData(useLocalSearchParams<{ from?: string; how?: string; line?: string }>());
  const real = !!p.line && !!p.from;
  const from = (real ? p.from! : 'Priya').slice(0, 20);
  const line = (real ? p.line! : VOUCHES_FOR_YOU.priya.line).slice(0, 150);
  const how = (real ? p.how ?? '' : VOUCHES_FOR_YOU.priya.howTheyKnow).slice(0, 40);

  const accept = () => {
    services.vouch.acceptInvite({ from, howTheyKnow: how, line });
    router.replace('/signup/about');
  };

  return (
    <Screen
      footer={
        <>
          <Button label={copy.m2.accept} onPress={accept} />
          <Button label={copy.m2.notNow} variant="ghost" onPress={() => router.replace('/')} />
        </>
      }
    >
      <Stack gap={16}>
        <Wordmark size={32} />
        <T v="title">{copy.m2.title(from)}</T>
        <T muted>{copy.m2.body(from)}</T>
        <Card>
          <Pill label={copy.m2.label(from)} small />
          <T v="quote" style={{ marginTop: 10 }}>“{line}”</T>
          {how ? <T v="caption" muted style={{ marginTop: 6 }}>{how}</T> : null}
        </Card>
        <T v="caption" faint>{copy.m2.note(from)}</T>
      </Stack>
    </Screen>
  );
}

// Real links in the live app, the made-up flow in the demo.
export default LIVE ? InviteLive : InviteDemo;
