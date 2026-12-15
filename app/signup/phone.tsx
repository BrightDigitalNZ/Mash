// Sign in. A phone number, a code sent by text, and for a new account a date of birth.
// Live app only: the demo has no accounts. Whoever sent the person here says where to go
// next; a link opened before signing in is waiting in the store and is picked up there.
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Chip, Field, Row, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { ApiError, sayError } from '@/live/api';
import { account } from '@/services/live';
import { useStore } from '@/store';

const CODES = [{ label: 'NZ +64', v: '+64' }, { label: 'AU +61', v: '+61' }, { label: 'UK +44', v: '+44' }, { label: 'US +1', v: '+1' }];

export default function Phone() {
  const { c } = useTheme();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [prefix, setPrefix] = useState('+64');
  const [number, setNumber] = useState('');
  const [code, setCode] = useState('');
  const [needDob, setNeedDob] = useState(false);
  const [dob, setDob] = useState({ d: '', m: '', y: '' });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Closed testing: the server asks for a tester code until text messages are switched on.
  const [needKey, setNeedKey] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const saved = useStore((s) => s.testerCode);

  const digits = number.replace(/\D/g, '').replace(/^0+/, '');
  const phone = prefix + digits;
  const iso = `${dob.y.padStart(4, '0')}-${dob.m.padStart(2, '0')}-${dob.d.padStart(2, '0')}`;
  const dobReady = dob.d.length > 0 && dob.m.length > 0 && dob.y.length === 4;

  const send = async () => {
    setBusy(true); setErr(null);
    try {
      const key = accessKey.trim() || saved || undefined;
      const out = await account.start(phone, key);
      // A code that worked is kept on this phone, so it is only ever typed once.
      if (key && out.devCode) useStore.getState().patch({ testerCode: key });
      // A test server hands the code back so it can be tried without a phone.
      if (out.devCode) setCode(out.devCode);
      setStep('code');
    } catch (e) {
      if (e instanceof ApiError && e.code === 'test_access_needed') { setErr(needKey ? sayError(e) : null); setNeedKey(true); if (saved && !accessKey) useStore.getState().patch({ testerCode: null }); }
      else setErr(sayError(e));
    } finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true); setErr(null);
    try {
      await account.verify(phone, code.trim(), needDob ? iso : undefined);
      const s = useStore.getState();
      // Someone who already has a profile skips the basics, wherever they came in from.
      const hasProfile = !!s.you && !!s.serverMe?.profileComplete;
      const to = next && !(next === '/signup/about' && hasProfile) ? next : hasProfile ? '/(tabs)/intros' : '/signup/about';
      // Go back to the screen that sent the person here if it is still open underneath,
      // so there is only ever one copy of it.
      if (router.canDismiss()) router.dismissTo(to as Href);
      else router.replace(to as Href);
    } catch (e) {
      // A new number: the code was right, and now we need a date of birth to finish.
      if (e instanceof ApiError && e.code === 'date_of_birth_needed') setNeedDob(true);
      else setErr(sayError(e));
    } finally { setBusy(false); }
  };

  if (step === 'phone') {
    return (
      <Screen back footer={<Button label={copy.phone.send} disabled={digits.length < 7 || (needKey && accessKey.trim().length < 3)} loading={busy} onPress={send} />}>
        <Stack gap={16}>
          <T v="title">{copy.phone.title}</T>
          <T muted>{copy.phone.body}</T>
          <Row wrap>{CODES.map((x) => <Chip key={x.v} label={x.label} selected={prefix === x.v} onPress={() => setPrefix(x.v)} />)}</Row>
          <Field label={copy.phone.number} value={number} onChangeText={setNumber} keyboardType="phone-pad" autoComplete="tel" placeholder="21 123 4567" maxLength={16} />
          {needKey ? <Field label={copy.phone.tester} value={accessKey} onChangeText={setAccessKey} autoCapitalize="none" autoCorrect={false} maxLength={60} hint={copy.phone.testerHint} /> : null}
          {err ? <T v="caption" color={c.danger}>{err}</T> : null}
        </Stack>
      </Screen>
    );
  }
  return (
    <Screen back={() => { setStep('phone'); setNeedDob(false); setErr(null); }} footer={<Button label={needDob ? copy.phone.finish : copy.phone.verify} disabled={code.trim().length !== 6 || (needDob && !dobReady)} loading={busy} onPress={verify} />}>
      <Stack gap={16}>
        <T v="title">{needDob ? copy.phone.dobTitle : copy.phone.codeTitle}</T>
        <T muted>{needDob ? copy.phone.dobBody : needKey || saved ? copy.phone.codeShown : copy.phone.codeBody(phone)}</T>
        {needDob ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label={copy.phone.day} value={dob.d} onChangeText={(t) => setDob({ ...dob, d: t.replace(/\D/g, '') })} keyboardType="number-pad" maxLength={2} placeholder="14" /></View>
            <View style={{ flex: 1 }}><Field label={copy.phone.month} value={dob.m} onChangeText={(t) => setDob({ ...dob, m: t.replace(/\D/g, '') })} keyboardType="number-pad" maxLength={2} placeholder="05" /></View>
            <View style={{ flex: 1.4 }}><Field label={copy.phone.year} value={dob.y} onChangeText={(t) => setDob({ ...dob, y: t.replace(/\D/g, '') })} keyboardType="number-pad" maxLength={4} placeholder="1992" /></View>
          </View>
        ) : (
          <Field label={copy.phone.code} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, ''))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} placeholder="123456" />
        )}
        {err ? <T v="caption" color={c.danger}>{err}</T> : null}
        {!needDob ? <Button label={copy.phone.resend} variant="ghost" small onPress={send} /> : null}
      </Stack>
    </Screen>
  );
}
