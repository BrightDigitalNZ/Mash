// After "Introduce a friend": the same screen as the single's, as three steps, before any
// boxes to fill in. A friend who arrives by a link from a single skips this and goes
// straight to /introduce, because they have already been asked.
import { router } from 'expo-router';

import { PitchScreen } from '@/components/PitchScreen';
import { copy } from '@/lib/copy';

export default function FriendIntro() {
  return <PitchScreen {...copy.friendIntro} numbered onCta={() => router.push('/introduce')} />;
}
