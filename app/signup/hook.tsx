// After "I'm single": what this is and three reasons to care, on one screen.
import { router } from 'expo-router';

import { PitchScreen } from '@/components/PitchScreen';
import { copy } from '@/lib/copy';

export default function Hook() {
  return <PitchScreen {...copy.hook} numbered onCta={() => router.push('/signup/about')} />;
}
