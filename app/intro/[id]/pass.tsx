// I3. Not for me. If the person is open to being suggested, the tester can invite a friend
// to meet them. The invitation carries nothing about the person: they are asked first.
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, useRef } from 'react';

import { PROTOTYPE_URL } from '../../../config';
import { Avatar, Button, Card, Row, Screen, Stack, T, Tick, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { LIVE } from '@/live/api';
import { services, useIntros, usePerson, useIsLocked } from '@/services';

export default function Pass() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const intros = useIntros();
  const intro = intros.find((i) => i.id === id);
  const current = usePerson(intro?.personId);
  // In the live app the introduction leaves the list the moment the "no" is recorded.
  // Keep hold of who it was, so this screen can still say so.
  const known = useRef(current);
  if (current) known.current = current;
  const person = current ?? known.current;
  const [toast, setToast] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const isLocked = useIsLocked();
  const paid = !!id && !isLocked(id);

  useEffect(() => {
    if (paid && intro && intro.status === 'new') services.intros.decline(intro.id);
  }, [intro, paid]);

  if (!paid) return <Redirect href="/membership" />;

  if (!person) return <Screen back><T muted>Not found.</T></Screen>;
  const done = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/intros'));

  const passOn = async () => {
    const link = PROTOTYPE_URL || '(link to the prototype)';
    const r = await shareText(`${copy.pass.shareText} ${link}`);
    if (r === 'copied') { setToast(copy.share.copied); setSent(true); }
    else if (r === 'shared') setSent(true);
    else if (r === 'unavailable') setToast(copy.share.unavailable);
  };

  if (sent) {
    return (
      <Screen footer={<Button label={copy.pass.sentCta} onPress={done} />}>
        <Stack gap={18}>
          <T v="title">{copy.pass.sentTitle}</T>
          <Stack gap={12}>{copy.pass.sentSteps(person.firstName, person.gender).map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
          {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        </Stack>
      </Screen>
    );
  }

  if (LIVE || !person.shareableCardOn) {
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
          <Button label={copy.pass.passOn} onPress={passOn} />
          <Button label={copy.pass.noThanks} variant="ghost" onPress={done} />
        </>
      }
    >
      <Stack gap={14}>
        <T v="title">{copy.pass.title(person.firstName)}</T>
        <T muted>{copy.pass.body(person.firstName, person.gender)}</T>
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
