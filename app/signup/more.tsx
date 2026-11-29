// S3b. Add more. Collapsed by default. One group at a time, never a form.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Field, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';
import type { Extras, Prompt } from '@/types';

const INTERESTS = ['Cooking', 'Surfing', 'Hiking', 'Live music', 'Film', 'Reading', 'Climbing', 'Football', 'Dogs', 'Travel', 'Ceramics', 'Running', 'Board games', 'Theatre', 'Cycling', 'Gardening'];
const PROMPTS = ['A perfect Sunday', 'Call me when', "I'm weirdly good at", 'The thing about me is', 'Two truths and a lie'];
const GROUPS = ['Voice intro', 'Prompts', 'Interests', 'Everything else'] as const;
type Group = (typeof GROUPS)[number];

export default function More() {
  const { c } = useTheme();
  const draft = useDraft();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<Group>('Voice intro');
  const [e, setE] = useState<Extras>(draft.extras);
  const [recording, setRecording] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const save = () => {
    services.profile.setExtras(e);
    router.push('/signup/vouches');
  };

  const toggleRecord = () => {
    if (recording !== null) {
      if (timer.current) clearInterval(timer.current);
      setE({ ...e, voiceIntro: { seconds: recording } });
      setRecording(null);
      return;
    }
    setRecording(0);
    timer.current = setInterval(() => setRecording((s) => (s === null ? 0 : s + 1)), 1000);
  };

  const prompts = e.prompts ?? [];
  const setPrompt = (i: number, p: Partial<Prompt>) => {
    const next = [...prompts];
    next[i] = { ...(next[i] ?? { question: PROMPTS[i], answer: '' }), ...p };
    setE({ ...e, prompts: next });
  };

  return (
    <Screen back step="Optional" footer={<Button label={copy.more.cta} onPress={save} />}>
      <Stack gap={18}>
        <T v="title">{copy.more.title}</T>
        <T muted>{copy.more.body}</T>
        {!open ? (
          <Button label={copy.more.open} variant="secondary" onPress={() => setOpen(true)} />
        ) : (
          <>
            <Row wrap>{GROUPS.map((g) => <Chip key={g} label={g} selected={group === g} onPress={() => setGroup(g)} />)}</Row>

            {group === 'Voice intro' && (
              <Card>
                <T v="bodyStrong">Say hello in your own voice</T>
                <T v="caption" muted style={{ marginTop: 4 }}>Up to 20 seconds.</T>
                <View style={{ alignItems: 'center', paddingVertical: 18, gap: 10 }}>
                  <Button label={recording !== null ? `Stop (${recording}s)` : e.voiceIntro ? `Re-record (${e.voiceIntro.seconds}s saved)` : 'Record'} variant="secondary" onPress={toggleRecord} small />
                  <Sim>Simulated. No microphone is used in the prototype.</Sim>
                </View>
              </Card>
            )}

            {group === 'Prompts' && (
              <Stack>
                {[0, 1, 2].map((i) => (
                  <Card key={i}>
                    <Row wrap style={{ marginBottom: 10 }}>
                      {PROMPTS.map((q) => <Chip key={q} label={q} selected={prompts[i]?.question === q} onPress={() => setPrompt(i, { question: q })} />)}
                    </Row>
                    <Field label={`Prompt ${i + 1}`} placeholder="Your answer" value={prompts[i]?.answer ?? ''} onChangeText={(t) => setPrompt(i, { answer: t })} maxLength={120} />
                  </Card>
                ))}
              </Stack>
            )}

            {group === 'Interests' && (
              <Stack gap={8}>
                <T v="captionStrong" muted>Pick up to five</T>
                <Row wrap>
                  {INTERESTS.map((x) => {
                    const sel = (e.interests ?? []).includes(x);
                    return <Chip key={x} label={x} selected={sel} onPress={() => { const cur = e.interests ?? []; if (!sel && cur.length >= 5) return; setE({ ...e, interests: sel ? cur.filter((y) => y !== x) : [...cur, x] }); }} />;
                  })}
                </Row>
              </Stack>
            )}

            {group === 'Everything else' && (
              <Stack>
                <Field label="Education" value={e.education ?? ''} onChangeText={(t) => setE({ ...e, education: t })} placeholder="Where you studied" />
                <Field label="Pets" value={e.pets ?? ''} onChangeText={(t) => setE({ ...e, pets: t })} placeholder="A dog called Biscuit" />
                <Field label="Languages" value={(e.languages ?? []).join(', ')} onChangeText={(t) => setE({ ...e, languages: t.split(',').map((s) => s.trim()).filter(Boolean) })} placeholder="English, Mandarin" />
                <Field label="Religion" value={e.religion ?? ''} onChangeText={(t) => setE({ ...e, religion: t })} />
                <Field label="Politics" value={e.politics ?? ''} onChangeText={(t) => setE({ ...e, politics: t })} />
                <Field label="Star sign" value={e.starSign ?? ''} onChangeText={(t) => setE({ ...e, starSign: t })} />
                <Field label="Music" value={e.music ?? ''} onChangeText={(t) => setE({ ...e, music: t })} placeholder="Anything with a horn section" />
              </Stack>
            )}
            <View style={{ height: 1, backgroundColor: c.border }} />
          </>
        )}
      </Stack>
    </Screen>
  );
}
