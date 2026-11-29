// I5. You both said hi.
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Button, FadeIn, Screen, Stack, T, Toggle } from '@/components/ui';
import { copy, gender } from '@/lib/copy';
import { services, useMatch, useYou } from '@/services';

export default function MatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { match, intro, person } = useMatch(id);
  const you = useYou();
  if (!match || !intro || !person || !you) return <Screen back><T muted>Not found.</T></Screen>;
  const via = intro.viaMatchmaker;
  return (
    <Screen
      footer={
        <>
          <Button label={copy.match.chat} onPress={() => router.replace(`/chat/${match.id}`)} />
          <Button label={copy.match.back} variant="ghost" onPress={() => router.replace('/(tabs)/intros')} />
        </>
      }
    >
      <FadeIn>
        <View style={{ alignItems: 'center', paddingVertical: 28, gap: 16 }}>
          <View style={{ flexDirection: 'row' }}>
            <Avatar id={you.photos[0]} size={104} initial={you.firstName[0]} />
            <View style={{ marginLeft: -24 }}><Avatar id={person.photos[0]} size={104} /></View>
          </View>
          <T v="display" center>{copy.match.title}</T>
          <T muted center>{copy.match.body(you.firstName, person.firstName, via)}</T>
        </View>
      </FadeIn>
      <Stack>
        <Toggle label={copy.match.tell(via)} note={copy.match.tellNote(via, gender(via))} value={match.tellMatchmakerA} onValueChange={(v) => services.intros.tellMatchmaker(match.id, v)} />
      </Stack>
    </Screen>
  );
}
