// S4. Get vouched.
import { router } from 'expo-router';
import { useState } from 'react';

import { MIN_VOUCHES, PROTOTYPE_URL } from '../../config';
import { Avatar, Button, Card, Progress, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { MATCHMAKERS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useAsked, useVouches } from '@/services';

export default function Vouches() {
  const { c } = useTheme();
  const asked = useAsked();
  const vouches = useVouches();
  const [toast, setToast] = useState<string | null>(null);
  const arrived = vouches.length;

  const share = async () => {
    const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/vouch` : '(link to the prototype)';
    const r = await shareText(`${copy.vouches.shareText} ${link}`);
    if (r === 'copied') setToast(copy.share.copied);
    if (r === 'unavailable') setToast('Sharing is not available here. On a phone this opens the share sheet.');
  };

  return (
    <Screen back step="Step 4 of 4" footer={<Button label={copy.vouches.cta} disabled={arrived === 0} onPress={() => router.push('/signup/approve')} />}>
      <Stack gap={16}>
        <T v="title">{copy.vouches.title}</T>
        <T muted>{copy.vouches.body}</T>
        <Row style={{ gap: 12 }}>
          <Progress value={Math.min(1, arrived / MIN_VOUCHES)} />
        </Row>
        <Card onPress={share} accessibilityLabel={copy.vouches.share}>
          <T v="bodyStrong">🔗  {copy.vouches.share}</T>
          <T v="caption" muted style={{ marginTop: 4 }}>{PROTOTYPE_URL ? `${(PROTOTYPE_URL as string).replace(/^https?:\/\//, '')}/vouch` : 'meetoncrux.com/v/you'}</T>
        </Card>
        {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        <Stack gap={10}>
          {MATCHMAKERS.map((m) => {
            const has = vouches.some((v) => v.matchmakerFirstName === m.firstName);
            const pending = asked.includes(m.id) && !has;
            return (
              <Row key={m.id} style={{ justifyContent: 'space-between', minHeight: 48 }}>
                <Row gap={12}>
                  <Avatar initial={m.firstName[0]} size={36} />
                  <T v="bodyMedium">{m.firstName}</T>
                </Row>
                {has ? <T v="captionStrong" color={c.success}>{copy.vouches.vouched} ✓</T> : <Button label={pending ? copy.vouches.asked : copy.vouches.ask} small variant={pending ? 'ghost' : 'secondary'} loading={pending} onPress={() => services.vouch.ask(m.id)} accessibilityLabel={`Ask ${m.firstName} to vouch`} />}
              </Row>
            );
          })}
        </Stack>
        <Sim>{copy.vouches.sim}</Sim>
      </Stack>
    </Screen>
  );
}
