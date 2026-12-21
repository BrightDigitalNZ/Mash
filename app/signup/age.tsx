// Age, as a range. Enough to match people and to show on a profile, without a date of
// birth. Every range starts at 18. In the live app, someone not yet signed in goes on to
// the mobile number screen, where the account is made and everything so far is saved.
import { router } from 'expo-router';

import { Button, Chip, Row, Screen, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, useDraft } from '@/services';
import { finishSignIn } from '@/services/live';
import { useStore } from '@/store';

// The server's values on the left, what people see on the right.
export const AGE_RANGES: { v: string; l: string }[] = [
  ['18-25', '18–25'], ['26-30', '26–30'], ['31-35', '31–35'], ['36-40', '36–40'], ['41-45', '41–45'], ['46-50', '46–50'],
  ['51-55', '51–55'], ['56-60', '56–60'], ['61-65', '61–65'], ['66-70', '66–70'], ['71+', '71+'],
].map(([v, l]) => ({ v, l }));

export default function Age() {
  const d = useDraft();
  const next = async () => {
    if (!LIVE) { router.push('/signup/friends'); return; }
    // Already signed in, for example a friend who has now decided to look too. If they have
    // already agreed to being matched, save and go on. Otherwise ask for that first.
    const s = useStore.getState();
    if (s.token) {
      if (!s.serverMe?.consents.includes('matching')) { router.push('/signup/phone?mode=consent&as=single&next=/signup/friends'); return; }
      const to = await finishSignIn({ single: true, consented: false }).catch(() => '/signup/friends');
      router.replace(to as never);
      return;
    }
    router.push('/signup/phone?as=single&next=/signup/friends');
  };
  return (
    <Screen back footer={<Button label={copy.age.cta} disabled={!d.ageRange} onPress={next} />}>
      <Stack gap={16}>
        <T v="title">{copy.age.title}</T>
        <T muted>{copy.age.body}</T>
        <Row wrap>
          {AGE_RANGES.map((r) => <Chip key={r.v} label={r.l} selected={d.ageRange === r.v} onPress={() => services.profile.updateDraft({ ageRange: r.v })} accessibilityLabel={`Age ${r.l}`} />)}
        </Row>
      </Stack>
    </Screen>
  );
}
