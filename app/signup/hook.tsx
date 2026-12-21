// After "I'm single": what Nudge does for you, then a few things good to know.
import { router } from 'expo-router';

import { PitchScreen } from '@/components/PitchScreen';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { useStore } from '@/store';

export default function Hook() {
  const signedIn = !!useStore((s) => s.token);
  return (
    <PitchScreen
      {...copy.hook}
      onCta={() => router.push('/signup/about')}
      signIn={LIVE && !signedIn ? copy.hook.signIn : undefined}
      onSignIn={() => router.push('/signup/phone?mode=signin')}
      example={copy.hook.example}
      tip={copy.hook.tip}
      onExample={() => router.push('/how')}
    />
  );
}
