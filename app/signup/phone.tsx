// Mobile number and a code. This is where the account is made, so it comes last: after the
// person knows what Nudge does and has told it the obvious things. It is also where the
// permissions are ticked, because this is the moment anything leaves the phone.
//
// The country is filled in from the phone's own region and can be changed to any country.
// The number can be typed any way people type numbers: 021 123 4567, 21 1234567, +64 21...
// A number the phone fills in with its own +61 switches the country to match.
//
// ?as=single|friend says whose words to use for the permissions. ?mode=signin is for
// someone who already has an account. ?mode=consent is for someone signed in who has not
// yet agreed to being matched. ?next= is where to go afterwards.
import { getLocales } from 'expo-localization';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { type CountryCode, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString } from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Button, Field, Overlay, Screen, Stack, T, TextLink, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { ApiError, sayError } from '@/live/api';
import { account, finishSignIn } from '@/services/live';
import { useStore } from '@/store';
import { fonts, radius } from '@/theme';

const ALL = getCountries();
// A flag made from the country's two letters. Works on every phone, no images needed.
const flag = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
const names = (() => {
  try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch { return null; }
})();
const nameOf = (cc: string) => { try { return names?.of(cc) ?? cc; } catch { return cc; } };

// The phone's region, then its time zone, then New Zealand.
const ZONES: Record<string, CountryCode> = { 'Pacific/Auckland': 'NZ', 'Pacific/Chatham': 'NZ', 'Europe/London': 'GB', 'Pacific/Fiji': 'FJ' };
function homeCountry(): CountryCode {
  try {
    const r = getLocales()[0]?.regionCode?.toUpperCase();
    if (r && (ALL as string[]).includes(r)) return r as CountryCode;
  } catch { /* fall through */ }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (ZONES[tz]) return ZONES[tz];
    if (tz.startsWith('Australia/')) return 'AU';
  } catch { /* fall through */ }
  return 'NZ';
}

export default function Phone() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ next?: string; as?: string; mode?: string }>();
  const signingIn = params.mode === 'signin';
  const single = params.as !== 'friend';
  // mode=consent: already signed in, and only the permissions are missing.
  const [step, setStep] = useState<'phone' | 'code' | 'consent'>(params.mode === 'consent' ? 'consent' : 'phone');
  const [country, setCountry] = useState<CountryCode>(homeCountry);
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState('');
  const [number, setNumber] = useState('');
  const [code, setCode] = useState('');
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Closed testing: the server asks for a tester code until text messages are switched on.
  const [needKey, setNeedKey] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const saved = useStore((s) => s.testerCode);

  const parsed = useMemo(() => (number.trim() ? parsePhoneNumberFromString(number, country) : undefined), [number, country]);
  const possible = !!parsed && parsed.isPossible();
  const phone = parsed?.number ?? '';
  const example = useMemo(() => { try { return getExampleNumber(country, examples)?.formatNational() ?? ''; } catch { return ''; } }, [country]);
  const consentText = single ? copy.phone.agreeSingle : copy.phone.agreeFriend;

  // A number that starts with + carries its own country: follow it.
  const onNumber = (t: string) => {
    setErr(null);
    const plus = t.trim().startsWith('+') || t.trim().startsWith('00');
    if (plus) {
      const p = parsePhoneNumberFromString(t.trim().replace(/^00/, '+'));
      if (p?.country) { setCountry(p.country); setNumber(p.formatNational()); return; }
    }
    setNumber(t);
  };

  const send = async () => {
    if (!possible) { setErr(copy.phone.notValid); return; }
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
  const go = (to: string) => {
    // Go back to the screen that sent the person here if it is still open underneath, so
    // there is only ever one copy of it.
    if (router.canDismiss()) router.dismissTo(to as Href);
    else router.replace(to as Href);
  };
  const finish = async () => {
    setBusy(true); setErr(null);
    try {
      const me = useStore.getState().serverMe;
      // Signing in with a number that has no account yet: set it up like anyone new.
      const next = signingIn && !me?.profileComplete && single ? '/signup/about' : params.next;
      go(await finishSignIn({ single, consented: agree, next }));
    } catch (e) { setErr(sayError(e)); } finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true); setErr(null);
    try {
      const out = await account.verify(phone, code.trim());
      setBusy(false);
      // Someone who chose "Sign in" but turns out to be new has not ticked the permissions yet.
      if (signingIn && out.isNew) { setStep('consent'); return; }
      await finish();
    } catch (e) { setErr(sayError(e)); setBusy(false); }
  };

  // The tick and its words are one tap target. The two links sit below it, apart, so a tap
  // on the words never opens a policy by accident.
  const Consent = (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => setAgree(!agree)} accessibilityRole="checkbox" accessibilityState={{ checked: agree }} accessibilityLabel={consentText} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: agree ? c.accent : c.secondaryBorder, backgroundColor: agree ? c.accent : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
          {agree ? <T v="captionStrong" color={c.background}>✓</T> : null}
        </View>
        <T v="caption" muted style={{ flex: 1 }}>{consentText}</T>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 18, paddingLeft: 36 }}>
        <TextLink label={copy.membership.terms} muted onPress={() => router.push('/terms')} />
        <TextLink label={copy.membership.privacy} muted onPress={() => router.push('/privacy')} />
      </View>
    </View>
  );

  if (step === 'consent') {
    return (
      <Screen back={params.mode === 'consent' ? true : () => setStep('code')} footer={<Button label={copy.phone.verify} disabled={!agree} loading={busy} onPress={finish} />}>
        <Stack gap={16}>
          <T v="title">{copy.phone.title}</T>
          {Consent}
          {err ? <T v="caption" color={c.danger}>{err}</T> : null}
        </Stack>
      </Screen>
    );
  }

  if (step === 'code') {
    return (
      <Screen back={() => { setStep('phone'); setErr(null); }} footer={<Button label={copy.phone.verify} disabled={code.trim().length !== 6} loading={busy} onPress={verify} />}>
        <Stack gap={16}>
          <T v="title">{copy.phone.codeTitle}</T>
          <T muted>{needKey || saved ? copy.phone.codeShown : copy.phone.codeBody(parsed?.formatInternational() ?? phone)}</T>
          <Field label={copy.phone.code} value={code} onChangeText={(t) => setCode(t.replace(/\D/g, ''))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} placeholder="123456" />
          {err ? <T v="caption" color={c.danger}>{err}</T> : null}
          <Button label={copy.phone.resend} variant="ghost" small onPress={send} />
        </Stack>
      </Screen>
    );
  }

  const term = search.trim().toLowerCase();
  const list = ALL
    .map((cc) => ({ cc, name: nameOf(cc), dial: `+${getCountryCallingCode(cc)}` }))
    .filter((x) => !term || x.name.toLowerCase().includes(term) || x.dial.includes(term) || x.cc.toLowerCase() === term)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <View style={{ flex: 1 }}>
      <Screen back footer={<Button label={copy.phone.send} disabled={!possible || (!signingIn && !agree) || (needKey && accessKey.trim().length < 3)} loading={busy} onPress={send} />}>
        <Stack gap={16}>
          <T v="title">{signingIn ? copy.phone.signInTitle : copy.phone.title}</T>
          <T muted>{signingIn ? copy.phone.signInBody : copy.phone.body}</T>
          <View style={{ gap: 6 }}>
            <T v="captionStrong" muted>{copy.phone.number}</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={() => { setSearch(''); setPicking(true); }} accessibilityRole="button" accessibilityLabel={`${copy.phone.country}: ${nameOf(country)}, +${getCountryCallingCode(country)}`} style={({ pressed }) => ({ minHeight: 52, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.field, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
                <T style={{ fontSize: 20, lineHeight: 24 }}>{flag(country)}</T>
                <T>+{getCountryCallingCode(country)}</T>
                <T v="caption" muted>▾</T>
              </Pressable>
              <TextInput
                value={number}
                onChangeText={onNumber}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                placeholder={example}
                placeholderTextColor={c.placeholder}
                accessibilityLabel={copy.phone.number}
                maxLength={22}
                style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.field, color: c.text, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 17 }}
              />
            </View>
          </View>
          {needKey ? <Field label={copy.phone.tester} value={accessKey} onChangeText={setAccessKey} autoCapitalize="none" autoCorrect={false} maxLength={60} hint={copy.phone.testerHint} /> : null}
          {signingIn ? null : Consent}
          {err ? <T v="caption" color={c.danger}>{err}</T> : null}
        </Stack>
      </Screen>

      <Overlay visible={picking} onDismiss={() => setPicking(false)}>
        <View style={{ backgroundColor: c.card, borderRadius: radius.xl, padding: 16, gap: 10, maxHeight: 520 }} accessibilityViewIsModal>
          <TextInput value={search} onChangeText={setSearch} placeholder={copy.phone.search} placeholderTextColor={c.placeholder} accessibilityLabel={copy.phone.search} autoCorrect={false} style={{ minHeight: 46, borderRadius: radius.pill, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.field, color: c.text, paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 16 }} />
          <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
            {list.map((x) => (
              <Pressable key={x.cc} onPress={() => { setCountry(x.cc); setPicking(false); }} accessibilityRole="button" accessibilityLabel={`${x.name} ${x.dial}`} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, opacity: pressed ? 0.6 : 1 })}>
                <T style={{ fontSize: 20, lineHeight: 24 }}>{flag(x.cc)}</T>
                <T style={{ flex: 1 }} numberOfLines={1}>{x.name}</T>
                <T v="caption" muted>{x.dial}</T>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Overlay>
    </View>
  );
}
