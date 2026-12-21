// The kinds of link a person can arrive by, in the live app. Each landing screen shows only
// what the server is willing to say to someone who has not signed in. Signing in comes as
// late as possible: a friend writes their line first and signs in only to send it.
import * as Linking from 'expo-linking';
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Button, Card, Chip, Fact, Field, Row, Screen, Stack, T, Tick, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { sayError, withTester } from '@/live/api';
import { LinkBox } from '@/live/LinkBox';
import { shareText } from '@/lib/share';
import { usePendingLink, useServerMe, useToken, useYou } from '@/services';
import { account, sync } from '@/services/live';
import { useStore } from '@/store';

type Kind = 'ask' | 'join' | 'meet';
type Preview = Awaited<ReturnType<typeof account.preview>>;

const codeIn = (url: string | null | undefined) => (url ? /[#&?]c=([A-Za-z0-9_-]{20,})/.exec(url)?.[1] ?? null : null);

// Remembers the code from the address the app was opened with, so it survives signing in.
function useLinkCode(kind: Kind): string | null {
  const url = Linking.useURL();
  const pending = usePendingLink();
  useEffect(() => {
    const code = codeIn(url) ?? (Platform.OS === 'web' && typeof window !== 'undefined' ? codeIn(window.location.href) : null);
    if (code && useStore.getState().pendingLink?.code !== code) useStore.getState().patch({ pendingLink: { kind, code } });
  }, [url, kind]);
  return pending?.kind === kind ? pending.code : null;
}
function usePreview(code: string | null): Preview | 'loading' | null {
  const [p, setP] = useState<Preview | 'loading' | null>(code ? 'loading' : null);
  useEffect(() => {
    if (!code) { setP(null); return; }
    let on = true;
    setP('loading');
    account.preview(code).then((x) => { if (on) setP(x); }).catch(() => { if (on) setP({ state: 'ended' }); });
    return () => { on = false; };
  }, [code]);
  return p;
}

function Ended() {
  return (
    <Screen footer={<Button label={copy.links.endedCta} onPress={() => { useStore.getState().patch({ pendingLink: null }); router.replace('/'); }} />}>
      <Stack gap={14} style={{ paddingTop: 8 }}>
        <Wordmark size={28} />
        <T v="title">{copy.links.endedTitle}</T>
        <T muted>{copy.links.endedBody}</T>
      </Stack>
    </Screen>
  );
}
const Loading = () => <Screen><View /></Screen>;
const signInThen = (next: string, as: 'single' | 'friend') => router.push(`/signup/phone?as=${as}&next=${encodeURIComponent(next)}` as Href);

// --- a friend writes a line, then invites people ---------------------------------------------
export function IntroduceLive() {
  const { c } = useTheme();
  const token = useToken();
  const you = useYou();
  const code = useLinkCode('ask');
  const preview = usePreview(code);
  const [step, setStep] = useState<'line' | 'send' | 'picks' | 'done'>('line');
  const [me, setMe] = useState(you?.firstName ?? '');
  const [how, setHow] = useState('');
  const [line, setLine] = useState('');
  const [endorsementId, setEndorsementId] = useState<string | null>(null);
  const [joinUrl, setJoinUrl] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [invited, setInvited] = useState(0);
  const [sentToFriend, setSentToFriend] = useState(false);
  // A request that was passed on: who passed it, and the line the first friend wrote.
  const [passer, setPasser] = useState('');
  const [passedLine, setPassedLine] = useState<string | null>(null);
  const [passedOn, setPassedOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [shared, setShared] = useState<{ message: string; url: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const serverName = useStore((s) => s.serverMe) ? you?.firstName ?? '' : '';
  // The name of the person who asked. Kept once known, because the link is spent after the reply.
  const [asker, setAsker] = useState('');
  const open = preview && preview !== 'loading' && preview.state === 'open' ? preview : null;
  const isPass = open?.kind === 'pass' || !!passer;
  const fromPreview = open?.from ?? '';
  useEffect(() => { if (fromPreview) { if (open?.kind === 'pass') setPasser(fromPreview); else setAsker(fromPreview); } }, [fromPreview]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!me && you?.firstName) setMe(you.firstName); }, [you?.firstName]); // eslint-disable-line react-hooks/exhaustive-deps

  // Back from signing in with a line written beforehand: put it back and send it. The send
  // functions are defined further down, so the latest ones are kept in refs.
  const held = useStore((s) => s.pendingLine);
  const ready = !code || (preview !== 'loading' && preview !== null);
  const sendRef = useRef<((v: { me: string; how: string; line: string }) => void) | null>(null);
  const passRef = useRef<(() => void) | null>(null);
  const passWaiting = useRef(false);
  useEffect(() => {
    if (!token || !held || step !== 'line' || !ready) return;
    useStore.getState().patch({ pendingLine: null });
    setMe(held.me); setHow(held.how); setLine(held.line);
    if (isPass) { passWaiting.current = true; return; }
    if (held.line.length >= 10) sendRef.current?.(held);
  }, [token, held, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (passWaiting.current && token && me.trim()) { passWaiting.current = false; passRef.current?.(); }
  }, [me, token]);

  if (preview === 'loading') return <Loading />;
  if (code && preview && preview.state === 'ended' && step === 'line') return <Ended />;
  const name = asker || copy.links.yourFriend;

  const share = async (text: string) => {
    const r = await shareText(text);
    setNote(r === 'copied' ? copy.share.copied : r === 'unavailable' ? copy.share.unavailable : null);
    return r === 'shared' || r === 'copied';
  };
  // Not signed in yet: keep what was written on this phone, sign in, and come back to send it.
  const holdAndSignIn = () => {
    useStore.getState().patch({ pendingLine: { me: me.trim(), how: how.trim(), line: line.trim() } });
    signInThen('/introduce', 'friend');
  };
  const submit = async (v = { me, how, line }) => {
    if (!useStore.getState().token) { holdAndSignIn(); return; }
    setBusy(true); setNote(null);
    try {
      if (v.me.trim() && v.me.trim() !== serverName) await account.saveName(v.me);
      if (code) {
        const out = await account.replyToAsk(code, v.how.trim(), v.line.trim());
        useStore.getState().patch({ pendingLink: null });
        setEndorsementId(out.endorsementId);
        setStep('picks');
      } else {
        const out = await account.startLine(v.how.trim(), v.line.trim());
        setEndorsementId(out.endorsementId);
        setJoinUrl(out.url);
        setStep('send');
      }
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };
  sendRef.current = submit;
  const passOn = async () => {
    if (!endorsementId) return;
    setBusy(true); setNote(null);
    try {
      const { url } = await account.passOn(endorsementId);
      setShared({ message: copy.links.passText(asker), url: withTester(url) });
      setPassedOn(true);
      await share(`${copy.links.passText(asker)} ${withTester(url)}`);
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };
  const invite = async () => {
    if (!endorsementId) return;
    setBusy(true); setNote(null);
    try {
      const sentence = copy.m1.whys.find((w) => w.label === why)?.sentence;
      const { url } = await account.inviteToMeet(endorsementId, why ?? undefined);
      const message = copy.links.toPick(asker, sentence);
      setShared({ message, url: withTester(url) });
      setInvited((n) => n + 1); setWhy(null);
      await share(`${message} ${withTester(url)}`);
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };

  if (step === 'done') {
    return (
      <Screen footer={<Button label={copy.m1.doneCta} onPress={() => { sync().catch(() => {}); router.replace('/(tabs)/matchmaker'); }} />}>
        <Stack gap={18}>
          <T v="title">{copy.m1.doneTitle}</T>
          <Stack gap={12}>{copy.links.doneSteps(name, invited).map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
          <Fact {...copy.facts.introduced} />
        </Stack>
      </Screen>
    );
  }
  if (step === 'send') {
    return (
      <Screen footer={<Button label={sentToFriend ? copy.m1.picksNext : copy.links.sendToFriend} loading={busy} onPress={async () => { if (sentToFriend) { setStep('picks'); return; } if (joinUrl) { setSentToFriend(true); await share(`${copy.links.toSingle(line.trim())} ${withTester(joinUrl)}`); } }} />}>
        <Stack gap={16}>
          <T v="title">{copy.links.sendTitle}</T>
          <T muted>{copy.links.sendBody}</T>
          <Card><T v="quote">“{line.trim()}”</T></Card>
          {sentToFriend && joinUrl ? <LinkBox label={copy.links.yourMessage} message={copy.links.toSingle(line.trim())} url={withTester(joinUrl)} /> : null}
          {note ? <T v="caption" color={c.accent}>{note}</T> : null}
        </Stack>
      </Screen>
    );
  }
  if (step === 'picks') {
    return (
      <Screen
        footer={
          <>
            <Button label={invited ? copy.links.inviteAnother : copy.links.inviteOne} loading={busy} onPress={invite} />
            <Button label={invited ? copy.m1.finish : copy.m1.skipPicks} variant="ghost" onPress={() => setStep('done')} />
          </>
        }
      >
        <Stack gap={16}>
          <T v="title">{copy.m1.picksTitle(name)}</T>
          <T muted>{copy.links.picksBody(name)}</T>
          {passedLine ? <Card><T v="captionStrong" color={c.accent}>{copy.m1.lineVia(passer, name)}</T><T v="quote" style={{ marginTop: 8 }}>“{passedLine}”</T></Card> : null}
          <Stack gap={8}>
            <T v="captionStrong" muted>{copy.links.whyLabel}</T>
            <Row wrap>{copy.m1.whys.map((w) => <Chip key={w.label} label={w.label} selected={why === w.label} onPress={() => setWhy(why === w.label ? null : w.label)} />)}</Row>
          </Stack>
          <Pressable onPress={() => setShowPreview(!showPreview)} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'flex-start' }}>
            <T v="caption" color={c.accent}>{showPreview ? copy.links.previewHide : copy.links.previewShow}</T>
          </Pressable>
          {showPreview ? (
            <Card>
              <T v="bodyStrong">{copy.links.previewTitle}</T>
              <T v="caption" muted style={{ marginTop: 6 }}>{copy.links.toPick(asker, copy.m1.whys.find((w) => w.label === why)?.sentence)}</T>
              <Stack gap={6} style={{ marginTop: 10 }}>{copy.links.previewSteps(name).map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
            </Card>
          ) : null}
          {invited ? <T v="caption" muted>{copy.links.invitedCount(invited)}</T> : null}
          {shared ? <LinkBox label={copy.links.yourMessage} message={shared.message} url={shared.url} /> : null}
          <Card>
            <T v="bodyStrong">{copy.m1.passTitle}</T>
            <T v="caption" muted style={{ marginTop: 4 }}>{copy.links.passBody(name)}</T>
            <Row style={{ marginTop: 12 }}>
              {passedOn ? <T v="captionStrong" color={c.success}>{copy.m1.passed} ✓</T> : <Button label={copy.m1.passCta} small variant="secondary" onPress={passOn} />}
            </Row>
          </Card>
          {note ? <T v="caption" color={c.accent}>{note}</T> : null}
        </Stack>
      </Screen>
    );
  }
  // A passed-on request: no line to write. Say who you are and start inviting.
  if (isPass) {
    const takeIt = async () => {
      if (!code) return;
      if (!useStore.getState().token) { holdAndSignIn(); return; }
      setBusy(true); setNote(null);
      try {
        if (me.trim() && me.trim() !== serverName) await account.saveName(me);
        const out = await account.accept(code);
        if (out.endorsementId) setEndorsementId(out.endorsementId);
        if (out.firstName) setAsker(out.firstName);
        setPassedLine(out.line ?? null);
        setStep('picks');
      } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
    };
    passRef.current = takeIt;
    return (
      <Screen back footer={<Button label={copy.links.continue} disabled={me.trim().length === 0} loading={busy} onPress={takeIt} />}>
        <Stack gap={16}>
          <T v="title">{copy.links.passTitle(passer)}</T>
          <T muted>{copy.links.passJob}</T>
          {!serverName ? <Field label={copy.m1.yourName} value={me} onChangeText={setMe} autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
          <Stack gap={12}>{copy.links.passSteps(passer).map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
          {note ? <T v="caption" color={c.danger}>{note}</T> : null}
        </Stack>
      </Screen>
    );
  }
  const ok = me.trim().length > 0 && how.trim().length > 0 && line.trim().length >= 10;
  return (
    <Screen back footer={<Button label={copy.links.saveLine} disabled={!ok} loading={busy} onPress={() => submit()} />}>
      <Stack gap={16}>
        <T v="title">{asker ? copy.m1.titleFor(asker) : copy.m1.title}</T>
        <T muted>{copy.m1.job}</T>
        {!code ? <T v="caption" muted>{copy.links.checkFirst}</T> : null}
        {!serverName ? <Field label={copy.m1.yourName} value={me} onChangeText={setMe} autoCapitalize="words" autoCorrect={false} maxLength={20} /> : null}
        <Field label={copy.links.how(name)} value={how} onChangeText={setHow} placeholder="e.g. Uni friends, 8 years" maxLength={40} />
        <Field label={copy.m1.line(asker)} value={line} onChangeText={(t) => setLine(t.replace(/ {2,}/g, ' '))} placeholder="e.g. Kind, sharp, terrible at mini golf." multiline maxLength={150} hint={`${line.length} of 150`} />
        <Stack gap={8}>
          <T v="caption" faint>{copy.m1.startersHint}</T>
          <Row wrap>{copy.links.starters(asker).map((s) => <Chip key={s} label={`+ ${s}`} accessibilityLabel={s} onPress={() => setLine((l) => (l.trim() ? l : `${s} `))} />)}</Row>
        </Stack>
        <Card>
          <T v="bodyStrong">{copy.links.seeTitle}</T>
          <Stack gap={8} style={{ marginTop: 8 }}>{copy.links.see(name).map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
        </Card>
        {note ? <T v="caption" color={c.danger}>{note}</T> : null}
      </Stack>
    </Screen>
  );
}

// Where a person who followed a "join" or "meet" link goes once they tap the button.
function useCarryOn(code: string | null) {
  const token = useToken();
  const me = useServerMe();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async () => {
    // Not signed in, or signed in without a finished profile: set up first. The mobile
    // number comes last, and the link is used straight after it.
    if (!token || !me?.profileComplete || !me.consents.includes('matching')) { router.push('/signup/about'); return; }
    if (!code) return;
    setBusy(true); setErr(null);
    try {
      const out = await account.accept(code);
      router.replace(out.kind === 'meet' ? '/(tabs)/intros' : '/signup/replies');
    } catch (e) { setErr(sayError(e)); } finally { setBusy(false); }
  };
  return { go, busy, err };
}

// --- a single who was written about by a friend ---------------------------------------------
export function InviteLive() {
  const { c } = useTheme();
  const code = useLinkCode('join');
  const preview = usePreview(code);
  const { go, busy, err } = useCarryOn(code);
  if (preview === 'loading') return <Loading />;
  if (!code || !preview || preview.state === 'ended') return <Ended />;
  const from = preview.from ?? '';
  return (
    <Screen footer={<><Button label={copy.m2.accept} loading={busy} onPress={go} /><Button label={copy.m2.notNow} variant="ghost" onPress={() => router.replace('/')} /></>}>
      <Stack gap={16} style={{ paddingTop: 8 }}>
        <Wordmark size={32} />
        <T v="title">{copy.m2.title(from)}</T>
        <T muted>{copy.m2.body(from)}</T>
        <Card style={{ borderWidth: 1.5, borderColor: c.accent }}>
          <T v="label" color={c.accent}>{copy.m2.label(from).toUpperCase()}</T>
          <T v="quote" style={{ marginTop: 8 }}>“{preview.line}”</T>
          {preview.howTheyKnow ? <T v="caption" muted style={{ marginTop: 8 }}>{preview.howTheyKnow}</T> : null}
        </Card>
        <T v="caption" muted>{copy.m2.note(from)}</T>
        {err ? <T v="caption" color={c.danger}>{err}</T> : null}
      </Stack>
    </Screen>
  );
}

// --- someone a friend thinks should meet a single ---------------------------------------------
export function MeetLive() {
  const { c } = useTheme();
  const code = useLinkCode('meet');
  const preview = usePreview(code);
  const { go, busy, err } = useCarryOn(code);
  if (preview === 'loading') return <Loading />;
  if (!code || !preview || preview.state === 'ended') return <Ended />;
  const from = preview.from ?? '';
  const sentence = copy.m1.whys.find((w) => w.label === preview.why)?.sentence;
  return (
    <Screen footer={<Button label={copy.meet.cta} loading={busy} onPress={go} />}>
      <Stack gap={16} style={{ paddingTop: 8 }}>
        <Wordmark size={32} />
        <T v="title">{copy.meet.title(from)}</T>
        {sentence ? <Card><T v="label" color={c.accent}>{copy.meet.why(from).toUpperCase()}</T><T v="quote" style={{ marginTop: 8 }}>{sentence}</T></Card> : null}
        <T muted>{copy.links.meetBody}</T>
        <Stack gap={10}>{copy.links.meetSteps.map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
        {err ? <T v="caption" color={c.danger}>{err}</T> : null}
      </Stack>
    </Screen>
  );
}
