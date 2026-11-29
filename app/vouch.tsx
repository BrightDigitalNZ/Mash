// M1. Vouch for a friend. Reached from the welcome screen and from the share link (/vouch).
import { router } from 'expo-router';
import { useState } from 'react';

import { PROTOTYPE_URL } from '../config';
import { Button, Chip, Field, Row, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useYou } from '@/services';

export default function VouchForFriend() {
  const { c } = useTheme();
  const you = useYou();
  const [firstName, setFirstName] = useState('');
  const [how, setHow] = useState('');
  const [line, setLine] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const ok = firstName.trim().length > 0 && how.trim().length > 0 && line.trim().length >= 10;

  const send = async () => {
    services.vouch.vouchForFriend({ firstName, howTheyKnow: how, line });
    const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/invite?from=${encodeURIComponent(you?.firstName ?? 'A friend')}` : '(link to the prototype)';
    const r = await shareText(`${copy.m1.shareText} ${link}`);
    if (r === 'copied') setToast(copy.share.copied);
    // Show the tester what their friend receives, then their matchmaker home.
    router.replace({ pathname: '/invite', params: { from: you?.firstName ?? 'Priya', name: firstName.trim(), how: how.trim(), line: line.trim(), preview: '1' } });
  };

  return (
    <Screen back step="Set up a friend" footer={<Button label={copy.m1.cta} disabled={!ok} onPress={send} />}>
      <Stack gap={16}>
        <T v="title">{copy.m1.title}</T>
        <T muted>{copy.m1.body}</T>
        <Field label={copy.m1.firstName} value={firstName} onChangeText={setFirstName} placeholder="Mia" autoCapitalize="words" autoCorrect={false} maxLength={20} />
        <Field label={copy.m1.how} value={how} onChangeText={setHow} placeholder="Uni friends, 8 years" maxLength={40} />
        <Row wrap>{copy.m1.starters.map((s) => <Chip key={s} label={s} onPress={() => setLine((l) => (l.trim() ? l : `${s} `))} />)}</Row>
        <Field label={copy.m1.vouch} value={line} onChangeText={(t) => setLine(t.slice(0, 150))} placeholder="Kind, sharp, terrible at mini golf. The friend everyone calls first." multiline maxLength={150} hint={`${line.length} of 150`} />
        <T v="caption" faint>{copy.m1.note}</T>
        {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
      </Stack>
    </Screen>
  );
}
