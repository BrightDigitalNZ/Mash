// After "I have a single friend": what the friend will do, then a few things good to know.
// A friend who arrives by a link from a single skips this and goes straight to /introduce,
// because they have already been asked.
import { router } from 'expo-router';

import { PitchScreen } from '@/components/PitchScreen';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { useStore } from '@/store';

export default function FriendIntro() {
  const signedIn = !!useStore((s) => s.token);
  return (
    <PitchScreen
      {...copy.friendIntro}
      onCta={() => router.push('/introduce')}
      signIn={LIVE && !signedIn ? copy.friendIntro.signIn : undefined}
      onSignIn={() => router.push('/signup/phone?mode=signin&next=/introduce')}
    />
  );
}
