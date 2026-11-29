// S5. Approve your vouches. Never shows a count, shows names.
import { router } from 'expo-router';

import { MIN_VOUCHES } from '../../config';
import { Button, Row, Screen, Stack, T, VouchCard, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useVouches } from '@/services';

export default function Approve() {
  const { c } = useTheme();
  const vouches = useVouches();
  const approved = vouches.filter((v) => v.status === 'approved');
  const pending = vouches.filter((v) => v.status === 'pending');
  const live = approved.length >= MIN_VOUCHES;
  const pinnedCount = approved.filter((v) => v.pinned).length;

  return (
    <Screen
      back
      step="Your vouches"
      footer={live ? <Button label={copy.approve.cta} onPress={() => router.push('/signup/blurb')} /> : <Button label={copy.approve.waiting} variant="ghost" onPress={() => router.back()} />}
    >
      <Stack gap={16}>
        <T v="title">{copy.approve.title}</T>
        <T muted>{copy.approve.body}</T>
        <T v="captionStrong" color={c.accent}>{copy.approve.vouchedBy(approved.map((v) => v.matchmakerFirstName))}</T>

        {pending.map((v) => (
          <VouchCard key={v.id} name={v.matchmakerFirstName} how={v.howTheyKnow} line={v.line}>
            <Stack gap={8} style={{ marginTop: 14 }}>
              <Button label={copy.approve.approve} onPress={() => services.vouch.approve(v.id)} accessibilityLabel={`Approve ${v.matchmakerFirstName}'s vouch`} />
              <Row>
                <Button label={copy.approve.change} variant="secondary" small onPress={() => services.vouch.askForChange(v.id)} accessibilityLabel={`Ask ${v.matchmakerFirstName} for a change`} />
                <Button label={copy.approve.decline} variant="ghost" small onPress={() => services.vouch.decline(v.id)} accessibilityLabel={`Decline ${v.matchmakerFirstName}'s vouch`} />
              </Row>
            </Stack>
          </VouchCard>
        ))}

        {approved.map((v) => (
          <VouchCard key={v.id} name={v.matchmakerFirstName} how={v.howTheyKnow} line={v.line} pinned={v.pinned}>
            <Row style={{ marginTop: 12 }}>
              <Button label={v.pinned ? copy.approve.unpin : copy.approve.pin} variant="secondary" small disabled={!v.pinned && pinnedCount >= 2} onPress={() => services.vouch.pin(v.id, !v.pinned)} accessibilityLabel={`${v.pinned ? 'Unpin' : 'Pin'} ${v.matchmakerFirstName}'s vouch`} />
            </Row>
          </VouchCard>
        ))}
        {approved.length ? <T v="caption" faint>{copy.approve.pinNote}</T> : null}
      </Stack>
    </Screen>
  );
}
