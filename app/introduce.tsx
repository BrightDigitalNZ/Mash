// The friend's side. In order: a line about the single, who they should meet, then a
// clear message to each person, sent from the friend's own phone. Reached from the
// welcome screen, the Friends tab, and the link a single sends
// (/introduce?for=Name&g=man&w=men), in which case the basics are already known.
//
// A friend with nobody in mind can pass the ask on to one of their own friends. That link
// adds &via=Tom&line=..., and the person who opens it does not know the single, so they
// skip the line and only pick. This is how an intro reaches past the single's own circle.
import { LIVE } from '@/live/api';
import { IntroduceLive } from '@/live/links';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { GENDERS, WANTS } from '@/components/BasicsFields';
import { Avatar, Button, Card, Chip, Fact, Field, Row, Screen, Sim, Stack, T, Tick, useTheme } from '@/components/ui';
import { FRIEND_PICKS, MATCHMAKERS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { linkTo, useLinkData } from '@/lib/linkData';
import { shareText } from '@/lib/share';
import { services, useYou } from '@/services';
import { radius } from '@/theme';
import type { Gender, WantsToMeet } from '@/types';

const isGender = (v?: string): v is Gender => v === 'woman' || v === 'man' || v === 'non-binary';
const isWants = (v?: string): v is WantsToMeet => v === 'women' || v === 'men' || v === 'everyone';

function IntroduceFriendDemo() {
  const { c } = useTheme();
  const you = useYou();
  const params = useLinkData(useLocalSearchParams<{ for?: string; g?: string; w?: string; via?: string; line?: string }>());
  const askedBy = (params.for ?? '').trim().slice(0, 20);
  const via = askedBy ? (params.via ?? '').trim().slice(0, 20) : '';
  const viaLine = via ? (params.line ?? '').trim().slice(0, 150) : '';
  const passedOn = !!via && viaLine.length > 0 && isGender(params.g) && isWants(params.w);
  // A friend who starts here themselves picks the person from their contacts first, so the
  // name is never typed. Someone who arrived by a link already has the name.
  const [step, setStep] = useState<'who' | 'line' | 'picks' | 'tell' | 'done'>(askedBy ? 'line' : 'who');
  const [search, setSearch] = useState('');
  const [me, setMe] = useState(you?.firstName ?? '');
  const [firstName, setFirstName] = useState(askedBy);
  const [gender, setGender] = useState<Gender | null>(isGender(params.g) ? params.g : null);
  const [wants, setWants] = useState<WantsToMeet | null>(isWants(params.w) ? params.w : null);
  const [how, setHow] = useState(passedOn ? `Friend of ${via}` : '');
  const [line, setLine] = useState(passedOn ? viaLine : '');
  const [why, setWhy] = useState<Record<string, string>>({});
  const [passed, setPassed] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);
  const [sent, setSent] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const name = firstName.trim();
  const g = gender ?? undefined;
  const myName = me.trim();
  const text = line.trim();
  const needBasics = !askedBy || !isGender(params.g) || !isWants(params.w);
  const ok = name.length > 0 && myName.length > 0 && how.trim().length > 0 && text.length >= 10 && !!gender && !!wants;
  const share = async (body: string) => {
    const r = await shareText(body);
    if (r === 'copied') setToast(copy.share.copied);
    if (r === 'unavailable') setToast(copy.share.unavailable);
    return r === 'shared' || r === 'copied';
  };
  const passOn = async () => {
    const link = linkTo('/introduce', { for: name, g: gender ?? undefined, w: wants ?? undefined, via: passedOn ? via : myName, line: text });
    if (await share(`${copy.m1.passText(name, g, text)} ${link}`)) setPassed(true);
  };

  const save = () => {
    services.vouch.vouchForFriend({ firstName: name, howTheyKnow: how, line: text, picks });
    setStep('done');
  };

  if (step === 'done') {
    return (
      <Screen footer={<Button label={copy.m1.doneCta} onPress={() => router.replace('/(tabs)/matchmaker')} />}>
        <Stack gap={18}>
          <T v="title">{copy.m1.doneTitle}</T>
          <Stack gap={12}>{(passedOn ? copy.m1.doneStepsVia(name, via, picks.length) : copy.m1.doneSteps(name, g, picks.length)).map((s) => <Tick key={s}>{s}</Tick>)}</Stack>
          <Fact {...copy.facts.introduced} />
        </Stack>
      </Screen>
    );
  }

  if (step === 'tell') {
    const sentence = (p: string) => copy.m1.whys.find((w) => w.label === why[p])?.sentence;
    const messages = [
      ...(!askedBy ? [{ id: '__single', label: copy.m1.toSingleLabel(name, g), words: copy.m1.toSingle(name, text), link: linkTo('/invite', { from: myName, how: how.trim(), line: text }) }] : []),
      ...picks.map((p) => ({
        id: p,
        pick: p,
        label: copy.m1.toPickLabel(p, name),
        words: passedOn ? copy.m1.toPickVia(p, name, via, g, text, sentence(p)) : copy.m1.toPick(p, name, g, text, sentence(p)),
        link: linkTo('/meet', { name, from: myName, g: gender ?? undefined, line: text, by: passedOn ? via : undefined, why: why[p] || undefined }),
      })),
    ] as { id: string; pick?: string; label: string; words: string; link: string }[];
    const send = async (id: string, body: string) => {
      if (await share(body)) setSent((x) => (x.includes(id) ? x : [...x, id]));
    };
    return (
      <Screen back={() => setStep('picks')} step="3 of 3" footer={<Button label={copy.m1.finish} onPress={save} />}>
        <Stack gap={16}>
          <T v="title">{copy.m1.tellTitle}</T>
          <T muted>{copy.m1.tellBody}</T>
          {messages.map((m) => (
            <Card key={m.id}>
              <T v="captionStrong" color={c.accent}>{m.label}</T>
              {/* Why these two: one tap, and the reason goes into the message. */}
              {m.pick && !sent.includes(m.id) ? (
                <View style={{ gap: 8, marginTop: 10 }}>
                  <T v="caption" muted>{copy.m1.whyLabel(m.pick, name)}</T>
                  <Row wrap>{copy.m1.whys.map((w) => <Chip key={w.label} label={w.label} selected={why[m.pick!] === w.label} onPress={() => setWhy((cur) => ({ ...cur, [m.pick!]: cur[m.pick!] === w.label ? '' : w.label }))} />)}</Row>
                </View>
              ) : null}
              <T style={{ marginTop: 10 }}>{m.words}</T>
              <T v="caption" faint style={{ marginTop: 4 }}>{copy.m1.linkNote}</T>
              <Row style={{ marginTop: 12 }}>
                {sent.includes(m.id) ? <T v="captionStrong" color={c.success}>{copy.m1.sent} ✓</T> : <Button label={copy.m1.send} small onPress={() => send(m.id, `${m.words} ${m.link}`)} accessibilityLabel={m.label} />}
              </Row>
            </Card>
          ))}
          {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        </Stack>
      </Screen>
    );
  }

  if (step === 'picks') {
    const list = FRIEND_PICKS.filter((p) => wants === 'everyone' || (wants === 'men' && p.gender === 'man') || (wants === 'women' && p.gender === 'woman'));
    const toggle = (p: string) => setPicks((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));
    // With nobody to tell (asked by link, no picks), go straight to done.
    const next = (chosen: string[]) => {
      setPicks(chosen);
      if (askedBy && chosen.length === 0) {
        services.vouch.vouchForFriend({ firstName: name, howTheyKnow: how, line: text, picks: [] });
        setStep('done');
      } else {
        setStep('tell');
      }
    };
    return (
      <Screen
        back={() => setStep('line')}
        step="2 of 3"
        footer={
          <>
            <Button label={copy.m1.picksNext} disabled={picks.length === 0} onPress={() => next(picks)} />
            <Button label={copy.m1.skipPicks} variant="ghost" onPress={() => next([])} />
          </>
        }
      >
        <Stack gap={16}>
          <T v="title">{copy.m1.picksTitle(name)}</T>
          <T muted>{copy.m1.picksBody(name, g)}</T>
          <T v="captionStrong" color={c.accent}>{copy.m1.picksFilter(name, wants ?? 'everyone')}</T>
          <Stack gap={8}>
            {list.map((p) => {
              const on = picks.includes(p.name);
              return (
                <Pressable key={p.name} onPress={() => toggle(p.name)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={p.name} style={({ pressed }) => [{ minHeight: 56, borderRadius: radius.md, borderWidth: 1.5, borderColor: on ? c.primaryBg : c.border, backgroundColor: on ? c.primaryBg : c.card, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: pressed ? 0.8 : 1 }]}>
                  <T v="bodyMedium" color={on ? c.primaryText : c.text}>{p.name}</T>
                  <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? c.primaryText : c.secondaryBorder, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <T v="captionStrong" color={c.primaryText}>✓</T> : null}
                  </View>
                </Pressable>
              );
            })}
          </Stack>
          <Sim>{copy.m1.picksSim}</Sim>
          <Card>
            <T v="bodyStrong">{copy.m1.passTitle}</T>
            <T v="caption" muted style={{ marginTop: 4 }}>{copy.m1.passBody(name, g)}</T>
            <Row style={{ marginTop: 12 }}>
              {passed ? <T v="captionStrong" color={c.success}>{copy.m1.passed} ✓</T> : <Button label={copy.m1.passCta} small variant="secondary" onPress={passOn} />}
            </Row>
            {toast ? <T v="caption" color={c.accent} style={{ marginTop: 8 }}>{toast}</T> : null}
          </Card>
        </Stack>
      </Screen>
    );
  }

  if (passedOn) {
    return (
      <Screen back step="1 of 3" footer={<Button label={copy.m1.next(g)} disabled={myName.length === 0} onPress={() => setStep('picks')} />}>
        <Stack gap={16}>
          <T v="title">{copy.m1.titleVia(via, name)}</T>
          <T muted>{copy.m1.bodyVia(via, name, g)}</T>
          <Card>
            <T v="captionStrong" color={c.accent}>{copy.m1.lineVia(via, name)}</T>
            <T v="quote" style={{ marginTop: 8 }}>“{text}”</T>
          </Card>
          {!you ? <Field label={copy.m1.yourName} value={me} onChangeText={setMe} autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
        </Stack>
      </Screen>
    );
  }

  if (step === 'who') {
    const term = search.trim().toLowerCase();
    const found = MATCHMAKERS.filter((m) => !term || `${m.firstName} ${m.lastName}`.toLowerCase().includes(term)).sort((a, b) => a.firstName.localeCompare(b.firstName));
    return (
      <Screen back>
        <Stack gap={14}>
          <T v="title">{copy.m1.whoTitle}</T>
          <T muted>{copy.m1.whoBody}</T>
          <Field label={copy.m1.whoSearch} value={search} onChangeText={setSearch} placeholder={copy.friends.search} autoCorrect={false} />
          <Stack gap={4}>
            {found.map((m) => (
              <Pressable key={m.id} onPress={() => { setFirstName(m.firstName); setGender(m.gender); setStep('line'); }} accessibilityRole="button" accessibilityLabel={copy.m1.whoPick(m.firstName)} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
                <Row gap={12} style={{ minHeight: 54, borderBottomWidth: 1, borderBottomColor: c.border }}>
                  <Avatar initial={m.firstName[0]} size={38} />
                  <T v="bodyMedium" style={{ flex: 1 }}>{m.firstName} {m.lastName}</T>
                  <T muted>›</T>
                </Row>
              </Pressable>
            ))}
          </Stack>
          <Button label={copy.m1.whoOther} variant="ghost" small onPress={() => { setFirstName(''); setGender(null); setStep('line'); }} />
          <Sim>{copy.m1.whoSim}</Sim>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen back={askedBy ? true : () => setStep('who')} step="1 of 3" footer={<Button label={copy.m1.next(g)} disabled={!ok} onPress={() => setStep('picks')} />}>
      <Stack gap={16}>
        <T v="title">{askedBy ? copy.m1.titleFor(askedBy) : name ? copy.m1.titleAbout(name) : copy.m1.title}</T>
        <T v="bodyMedium" color={c.accent}>{copy.m1.job}</T>
        <T muted>{askedBy ? copy.m1.bodyFor(askedBy, g) : copy.m1.body}</T>
        {!you ? <Field label={copy.m1.yourName} value={me} onChangeText={setMe} autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
        {!askedBy ? <Field label={copy.m1.firstName} value={firstName} onChangeText={setFirstName} placeholder="e.g. Mia" autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
        {needBasics ? (
          <>
            <Stack gap={8}>
              <T v="captionStrong" muted>{copy.m1.isA(name)}</T>
              <Row wrap>{GENDERS.map((x) => <Chip key={x.v} label={x.l} selected={gender === x.v} onPress={() => setGender(x.v)} />)}</Row>
            </Stack>
            <Stack gap={8}>
              <T v="captionStrong" muted>{copy.m1.wants(name)}</T>
              <Row wrap>{WANTS.map((x) => <Chip key={x.v} label={x.l} selected={wants === x.v} onPress={() => { setWants(x.v); setPicks([]); }} />)}</Row>
            </Stack>
          </>
        ) : null}
        <Field label={copy.m1.how(g)} value={how} onChangeText={setHow} placeholder="e.g. Uni friends, 8 years" maxLength={40} />
        {/* The starters live inside the same box as the line they start, so the link is obvious. */}
        <Card>
          <Field
            label={copy.m1.line(name)}
            value={line}
            onChangeText={(t) => setLine(t.slice(0, 150))}
            placeholder="e.g. Kind, sharp, terrible at mini golf. The friend everyone calls first."
            multiline
            maxLength={150}
            hint={`${line.length} of 150`}
            between={
              <View style={{ gap: 8, marginBottom: 4 }}>
                <T v="caption" faint>{copy.m1.startersHint}</T>
                <Row wrap>{copy.m1.starters(g).map((s) => <Chip key={s} label={`+ ${s}`} accessibilityLabel={s} onPress={() => setLine((l) => (l.trim() ? l : `${s} `))} />)}</Row>
              </View>
            }
          />
        </Card>
        <T v="caption" faint>{copy.m1.note(g)}</T>
        {!ok ? <T v="caption" color={c.accent}>{copy.m1.incomplete}</T> : null}
      </Stack>
    </Screen>
  );
}

// Real links in the live app, the made-up flow in the demo.
export default LIVE ? IntroduceLive : IntroduceFriendDemo;
