// How we'd introduce you. One AI-drafted blurb (from templates) to approve, and done.
// "Try another" changes the tone; "Edit" lets the single rewrite it. They approve every word.
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';

import { Button, Card, Field, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useApprovedVouches, useDraft, useYou } from '@/services';
import type { Tone } from '@/types';

const TONES: Tone[] = ['warm', 'funny', 'straight'];

export default function Blurb() {
  const { c } = useTheme();
  const d = useDraft();
  const you = useYou();
  const approved = useApprovedVouches();
  const [tone, setTone] = useState<Tone>('warm');
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const name = d.firstName.trim();
  const drafts = useMemo(() => services.ai.drafts(), [approved, name, you?.dealBreakers, you?.extras]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (t: string, tn: Tone | null) => {
    services.ai.consent();
    services.profile.commitDraft();
    services.profile.setBlurb(t.trim(), tn);
    services.intros.ensureWeek();
    router.replace('/(tabs)/intros');
  };

  // Reached without the basics (an old link, a refresh): collect them first.
  if (!name || !d.gender || !d.wantsToMeet) return <Redirect href="/signup/about" />;

  if (editing) {
    return (
      <Screen back={() => setEditing(false)} footer={<Button label={copy.blurb.save} disabled={text.trim().length < 10} onPress={() => finish(text, tone)} />}>
        <Stack gap={16}>
          <T v="title">{copy.blurb.editTitle}</T>
          <Field label={copy.blurb.label} value={text} onChangeText={setText} multiline maxLength={400} hint={`${text.length} of 400`} />
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen
      back
      footer={
        <>
          <Button label={copy.blurb.use} onPress={() => finish(drafts[tone], tone)} />
          <Row style={{ justifyContent: 'center' }}>
            <Button label={copy.blurb.another} variant="ghost" small onPress={() => setTone(TONES[(TONES.indexOf(tone) + 1) % TONES.length])} />
            <Button label={copy.blurb.edit} variant="ghost" small onPress={() => { setText(drafts[tone]); setEditing(true); }} />
          </Row>
        </>
      }
    >
      <Stack gap={16}>
        <T v="title">{copy.blurb.title}</T>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <T v="label" color={c.accent} style={{ flex: 1 }}>{copy.blurb.label.toUpperCase()}</T>
            <T v="label" muted>{copy.blurb.tones[tone].toUpperCase()}</T>
          </Row>
          <T v="quote" style={{ marginTop: 10 }}>{drafts[tone]}</T>
        </Card>
        <T v="caption" muted>{copy.blurb.consent}</T>
        <Sim>{copy.blurb.sim}</Sim>
      </Stack>
    </Screen>
  );
}
