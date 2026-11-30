// I3. Not for me. Pass them on to a friend if their shareable card is on.
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { PROTOTYPE_URL } from '../../../config';
import { Avatar, Button, Card, Row, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useIntros, useMembership, usePerson } from '@/services';

export default function Pass() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const intros = useIntros();
  const intro = intros.find((i) => i.id === id);
  const person = usePerson(intro?.personId);
  const [toast, setToast] = useState<string | null>(null);
  const paid = useMembership().status === 'paid' || id === intros[0]?.id;

  useEffect(() => {
    if (paid && intro && intro.status === 'new') services.intros.decline(intro.id);
  }, [intro, paid]);

  if (!paid) return <Redirect href="/membership" />;

  if (!person) return <Screen back><T muted>Not found.</T></Screen>;
  const done = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/intros'));

  const passOn = async () => {
    const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/intro/${intro?.id}` : '(link to the prototype)';
    const r = await shareText(`${copy.pass.shareText(person.firstName)} ${link}`);
    if (r === 'copied') setToast(copy.share.copied);
    else if (r === 'shared') done();
    else if (r === 'unavailable') setToast(copy.share.unavailable);
  };

  if (!person.shareableCardOn) {
    return (
      <Screen footer={<Button label={copy.intros.notForMe} onPress={done} />}>
        <Stack gap={12}>
          <T v="title">{copy.pass.notedTitle}</T>
          <T muted>{copy.pass.notedBody(person.firstName)}</T>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button label={copy.pass.passOn(person.gender)} onPress={passOn} />
          <Button label={copy.pass.noThanks} variant="ghost" onPress={done} />
        </>
      }
    >
      <Stack gap={14}>
        <T v="title">{copy.pass.title(person.firstName)}</T>
        <T muted>{copy.pass.body}</T>
        <Card style={{ borderWidth: 1, borderColor: c.accent }}>
          <Row gap={12}>
            <Avatar id={person.photos[0]} size={44} />
            <Stack gap={2} style={{ flex: 1 }}>
              <T v="bodyStrong">{person.firstName}, {person.age}</T>
              <T v="caption" muted numberOfLines={2}>“{services.vouch.pinnedFor(person.id)[0]?.line}”</T>
            </Stack>
          </Row>
        </Card>
        {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
      </Stack>
    </Screen>
  );
}
