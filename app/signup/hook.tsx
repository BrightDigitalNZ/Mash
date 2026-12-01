// After "I'm single": what this is and three reasons to care, on one screen.
import { router } from 'expo-router';

import { PitchScreen } from '@/components/PitchScreen';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { useStore } from '@/store';

export default function Hook() {
  return <PitchScreen {...copy.hook} numbered onCta={() => router.push(LIVE && !useStore.getState().token ? '/signup/phone?next=/signup/about' : '/signup/about')} />;
}
