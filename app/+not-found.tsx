import { Link } from 'expo-router';

import { Button, Screen, T } from '@/components/ui';

export default function NotFound() {
  return (
    <Screen>
      <T v="title">That screen is not in the prototype.</T>
      <Link href="/" asChild>
        <Button label="Back to the start" onPress={() => {}} style={{ marginTop: 24 }} />
      </Link>
    </Screen>
  );
}
