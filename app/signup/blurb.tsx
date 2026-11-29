// S6. Your friends have spoken. AI-drafted blurb in three tones, from templates.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';

import { Button, Card, Chip, Field, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useApprovedVouches, useBlurbConsented, useYou } from '@/services';
import type { Tone } from '@/types';

const TONES: Tone[] = ['warm', 'funny', 'straight'];

export default function Blurb() {
  const { c } = useTheme();
  const consented = useBlurbConsented();
  const you = useYou();
  const approved = useApprovedVouches();
  const drafts = useMemo(() => services.ai.drafts(), [approved, you?.firstName, you?.dealBreakers, you?.extras]); // eslint-disable-line react-hooks/exhaustive-deps
  const [tone, setTone] = useState<Tone>('warm');
  const [mode, setMode] = useState<'pick' | 'edit' | 'own'>('pick');
  const [text, setText] = useState('');

  const finish = (t: string, tn: Tone | null) => {
    services.profile.setBlurb(t.trim(), tn);
    services.intros.ensureWeek();
    router.push('/signup/live');
  };

  if (!consented) {
    return (
      <Screen back step="Your blurb" footer={<Button label={copy.blurb.consentCta} onPress={() => services.ai.consent()} />}>
        <Stack gap={16}>
          <T v="title">{copy.blurb.title}</T>
          <Card><T>{copy.blurb.consent}</T></Card>
        </Stack>
      </Screen>
    );
  }

  if (mode !== 'pick') {
    return (
      <Screen back={() => setMode('pick')} step="Your blurb" footer={<Button label={copy.blurb.save} disabled={text.trim().length < 10} onPress={() => finish(text, mode === 'edit' ? tone : null)} />}>
        <Stack gap={16}>
          <T v="title">{mode === 'edit' ? 'Edit your blurb' : 'Write your own'}</T>
          <Field label="Your blurb" value={text} onChangeText={setText} multiline maxLength={400} placeholder="A few lines about you" />
          <T v="caption" faint>{text.length} of 400</T>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen
      back
      step="Your blurb"
      footer={
        <>
          <Button label={copy.blurb.use} onPress={() => finish(drafts[tone], tone)} />
          <Row style={{ justifyContent: 'center' }}>
            <Button label={copy.blurb.edit} variant="ghost" small onPress={() => { setText(drafts[tone]); setMode('edit'); }} />
            <Button label={copy.blurb.own} variant="ghost" small onPress={() => { setText(''); setMode('own'); }} />
          </Row>
        </>
      }
    >
      <Stack gap={16}>
        <T v="title">{copy.blurb.title}</T>
        <Row>{TONES.map((t) => <Chip key={t} label={copy.blurb.tones[t]} selected={tone === t} onPress={() => setTone(t)} />)}</Row>
        <Card>
          <T v="label" color={c.accent}>{copy.blurb.label.toUpperCase()}</T>
          <T v="quote" style={{ marginTop: 10 }}>{drafts[tone]}</T>
        </Card>
        <Sim>{copy.blurb.sim}</Sim>
      </Stack>
    </Screen>
  );
}
