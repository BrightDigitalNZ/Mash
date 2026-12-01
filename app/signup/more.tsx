// More about you. Optional extras, one group at a time. Reached from Edit profile.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Field, Row, Screen, Sim, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, useDraft } from '@/services';
import type { Extras, Prompt } from '@/types';

const INTERESTS = ['Cooking', 'Surfing', 'Hiking', 'Live music', 'Film', 'Reading', 'Climbing', 'Football', 'Dogs', 'Travel', 'Ceramics', 'Running', 'Board games', 'Theatre', 'Cycling', 'Gardening'];
const PROMPTS = ['A perfect Sunday', 'Call me when', "I'm weirdly good at", 'The thing about me is', 'Two truths and a lie'];
// A voice intro needs real recording, which the live app does not have yet.
const GROUPS = (LIVE ? ['The basics', 'Prompts', 'Interests'] : ['The basics', 'Prompts', 'Interests', 'Voice intro']) as readonly ('The basics' | 'Prompts' | 'Interests' | 'Voice intro')[];
const OWN = 'Write your own';
type Group = (typeof GROUPS)[number];

export default function More() {
  const draft = useDraft();
  const [group, setGroup] = useState<Group>('The basics');
  const [e, setE] = useState<Extras>(draft.extras);
  const [recording, setRecording] = useState<number | null>(null);
  const [interest, setInterest] = useState('');
  // Which prompt cards are in "write your own" mode.
  const [own, setOwn] = useState<boolean[]>(() => [0, 1, 2].map((i) => { const q = draft.extras.prompts?.[i]?.question; return !!q && !PROMPTS.includes(q); }));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const save = () => {
    services.profile.setExtras(e);
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/me');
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
                      {PROMPTS.map((q) => <Chip key={q} label={q} selected={!own[i] && prompts[i]?.question === q} onPress={() => { setOwn(own.map((o, j) => (j === i ? false : o))); setPrompt(i, { question: q }); }} />)}
                      <Chip label={OWN} selected={own[i]} onPress={() => { setOwn(own.map((o, j) => (j === i ? true : o))); setPrompt(i, { question: '' }); }} accessibilityLabel={`${OWN}, prompt ${i + 1}`} />
                    </Row>
                    <Stack gap={10}>
                      {own[i] ? <Field label="Your prompt" placeholder="e.g. The hill I will die on" value={prompts[i]?.question ?? ''} onChangeText={(t) => setPrompt(i, { question: t })} maxLength={60} /> : null}
                      <Field label={own[i] ? 'Your answer' : `Prompt ${i + 1}`} placeholder="Your answer" value={prompts[i]?.answer ?? ''} onChangeText={(t) => setPrompt(i, { answer: t })} maxLength={120} />
                    </Stack>
                  </Card>
                ))}
              </Stack>
            )}

            {group === 'Interests' && (
              <Stack gap={10}>
                <T v="captionStrong" muted>Pick up to five, or add your own</T>
                <Row wrap>
                  {[...INTERESTS, ...(e.interests ?? []).filter((x) => !INTERESTS.includes(x))].map((x) => {
                    const sel = (e.interests ?? []).includes(x);
                    return <Chip key={x} label={x} selected={sel} onPress={() => { const cur = e.interests ?? []; if (!sel && cur.length >= 5) return; setE({ ...e, interests: sel ? cur.filter((y) => y !== x) : [...cur, x] }); }} />;
                  })}
                </Row>
                <Field label="Your own" placeholder="e.g. Sea swimming" value={interest} onChangeText={setInterest} maxLength={24} autoCapitalize="sentences" />
                <Button label="Add" small variant="secondary" disabled={!interest.trim() || (e.interests ?? []).length >= 5} onPress={() => { const x = interest.trim(); const cur = e.interests ?? []; if (!cur.includes(x)) setE({ ...e, interests: [...cur, x] }); setInterest(''); }} />
              </Stack>
            )}

            {group === 'The basics' && (
              <Stack>
                <Field label="Job" value={e.job ?? ''} onChangeText={(t) => setE({ ...e, job: t })} placeholder="e.g. Paediatric nurse" maxLength={40} />
                <Field label="Height" value={e.height ?? ''} onChangeText={(t) => setE({ ...e, height: t })} placeholder="e.g. 170 cm" maxLength={12} />
                <Field label="Education" value={e.education ?? ''} onChangeText={(t) => setE({ ...e, education: t })} placeholder="e.g. UNSW" />
                <Field label="Pets" value={e.pets ?? ''} onChangeText={(t) => setE({ ...e, pets: t })} placeholder="e.g. A dog called Biscuit" />
                <Field label="Languages" value={(e.languages ?? []).join(', ')} onChangeText={(t) => setE({ ...e, languages: t.split(',').map((s) => s.trim()).filter(Boolean) })} placeholder="e.g. English, Mandarin" />
                {/* Religion and politics are protected kinds of information. The live app does not ask. */}
                {LIVE ? null : <Field label="Religion" value={e.religion ?? ''} onChangeText={(t) => setE({ ...e, religion: t })} />}
                {LIVE ? null : <Field label="Politics" value={e.politics ?? ''} onChangeText={(t) => setE({ ...e, politics: t })} />}
                <Field label="Star sign" value={e.starSign ?? ''} onChangeText={(t) => setE({ ...e, starSign: t })} />
                <Field label="Music" value={e.music ?? ''} onChangeText={(t) => setE({ ...e, music: t })} placeholder="e.g. Anything with a horn section" />
              </Stack>
            )}
        </>
      </Stack>
    </Screen>
  );
}
