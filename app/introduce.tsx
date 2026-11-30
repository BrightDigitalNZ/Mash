// The friend's side. Two things, in order: a line about the single, then who they should
// meet. Reached from the welcome screen ("Introduce a friend"), the Friends tab, and the
// link a single sends (/introduce?for=Name), in which case the name is already known.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { PROTOTYPE_URL } from '../config';
import { Button, Chip, Field, Row, Screen, Sim, Stack, T, Tick, useTheme } from '@/components/ui';
import { FRIEND_PICKS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useYou } from '@/services';
import { radius } from '@/theme';

export default function IntroduceFriend() {
  const { c } = useTheme();
  const you = useYou();
  const params = useLocalSearchParams<{ for?: string }>();
  const askedBy = (params.for ?? '').trim().slice(0, 20);
  const [step, setStep] = useState<'line' | 'picks' | 'done'>('line');
  const [firstName, setFirstName] = useState(askedBy);
  const [how, setHow] = useState('');
  const [line, setLine] = useState('');
  const [picks, setPicks] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const name = firstName.trim();
  const ok = name.length > 0 && how.trim().length > 0 && line.trim().length >= 10;

  const finish = async (chosen: string[]) => {
    services.vouch.vouchForFriend({ firstName: name, howTheyKnow: how, line, picks: chosen });
    setPicks(chosen);
    // Someone who was asked just sends their reply. Someone introducing a friend unprompted
    // sends that friend an invite through their own messages.
    if (!askedBy) {
      const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/invite?from=${encodeURIComponent(you?.firstName ?? 'A friend')}` : '(link to the prototype)';
      const r = await shareText(`${copy.m1.shareText(line.trim())} ${link}`);
      if (r === 'copied') setToast(copy.share.copied);
    }
    setStep('done');
  };

  if (step === 'done') {
    return (
      <Screen footer={<Button label={copy.m1.doneCta} onPress={() => router.replace('/(tabs)/matchmaker')} />}>
        <Stack gap={18}>
          <T v="title">{copy.m1.doneTitle}</T>
          <Stack gap={12}>{copy.m1.doneSteps(name, picks.length).map((s) => <Tick key={s}>{s}</Tick>)}</Stack>
          {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        </Stack>
      </Screen>
    );
  }

  if (step === 'picks') {
    const toggle = (p: string) => setPicks((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));
    return (
      <Screen
        back={() => setStep('line')}
        step="2 of 2"
        footer={
          <>
            <Button label={askedBy ? copy.m1.ctaFor : copy.m1.cta} disabled={picks.length === 0} onPress={() => finish(picks)} />
            <Button label={copy.m1.skipPicks} variant="ghost" onPress={() => finish([])} />
          </>
        }
      >
        <Stack gap={16}>
          <T v="title">{copy.m1.picksTitle(name)}</T>
          <T muted>{copy.m1.picksBody(name)}</T>
          <Stack gap={8}>
            {FRIEND_PICKS.map((p) => {
              const on = picks.includes(p);
              return (
                <Pressable key={p} onPress={() => toggle(p)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p} style={({ pressed }) => [{ minHeight: 56, borderRadius: radius.md, borderWidth: 1.5, borderColor: on ? c.primaryBg : c.border, backgroundColor: on ? c.primaryBg : c.card, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: pressed ? 0.8 : 1 }]}>
                  <T v="bodyMedium" color={on ? c.primaryText : c.text}>{p}</T>
                  <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? c.primaryText : c.secondaryBorder, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <T v="captionStrong" color={c.primaryText}>✓</T> : null}
                  </View>
                </Pressable>
              );
            })}
          </Stack>
          <Sim>{copy.m1.picksSim}</Sim>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen back step="1 of 2" footer={<Button label={copy.m1.next} disabled={!ok} onPress={() => setStep('picks')} />}>
      <Stack gap={16}>
        <T v="title">{askedBy ? copy.m1.titleFor(askedBy) : copy.m1.title}</T>
        <T muted>{askedBy ? copy.m1.bodyFor(askedBy) : copy.m1.body}</T>
        {!askedBy ? <Field label={copy.m1.firstName} value={firstName} onChangeText={setFirstName} placeholder="Mia" autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
        <Field label={copy.m1.how} value={how} onChangeText={setHow} placeholder="Uni friends, 8 years" maxLength={40} />
        <Row wrap>{copy.m1.starters.map((s) => <Chip key={s} label={s} onPress={() => setLine((l) => (l.trim() ? l : `${s} `))} />)}</Row>
        <Field label={askedBy ? copy.m1.lineFor(askedBy) : copy.m1.line} value={line} onChangeText={(t) => setLine(t.slice(0, 150))} placeholder="Kind, sharp, terrible at mini golf. The friend everyone calls first." multiline maxLength={150} hint={`${line.length} of 150`} />
        <T v="caption" faint>{copy.m1.note}</T>
      </Stack>
    </Screen>
  );
}
