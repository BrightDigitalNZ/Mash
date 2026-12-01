// The basics: first name, I'm a, I'd like to meet. Three quick inputs, one screen.
// In the live app this is also where the person gives the two permissions the service
// cannot run without, and where a link they opened before signing in is finally used.
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BasicsFields, useBasicsReady } from '@/components/BasicsFields';
import { Button, Fact, Screen, Stack, T, TextLink, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE, sayError } from '@/live/api';
import { services, usePendingLink } from '@/services';
import { account } from '@/services/live';

export default function About() {
  const { c } = useTheme();
  const ok = useBasicsReady();
  const pending = usePendingLink();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const next = async () => {
    if (!LIVE) {
      services.profile.commitDraft();
      router.push('/signup/friends');
      return;
    }
    setBusy(true); setErr(null);
    try {
      await account.saveBasics(true);
      await account.giveConsents();
      // Someone who arrived by a friend's link carries on from where the link pointed.
      let to: Href = '/signup/friends';
      if (pending && pending.kind !== 'ask') {
        const out = await account.accept(pending.code);
        to = out.kind === 'meet' ? '/(tabs)/intros' : '/signup/replies';
      }
      router.replace(to);
    } catch (e) { setErr(sayError(e)); } finally { setBusy(false); }
  };

  return (
    <Screen back footer={<Button label={copy.about.cta} disabled={!ok || (LIVE && !agree)} loading={busy} onPress={next} />}>
      <Stack gap={14}>
        <T v="title">{copy.about.title}</T>
        {/* A reason to be here, on the first screen someone fills in. */}
        <Fact {...copy.facts.burnout} compact />
        <BasicsFields />
        {LIVE ? (
          <View style={{ gap: 6 }}>
            <Pressable onPress={() => setAgree(!agree)} accessibilityRole="checkbox" accessibilityState={{ checked: agree }} accessibilityLabel={copy.about.consent} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: agree ? c.accent : c.secondaryBorder, backgroundColor: agree ? c.accent : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                {agree ? <T v="captionStrong" color={c.background}>✓</T> : null}
              </View>
              <T v="caption" muted style={{ flex: 1 }}>{copy.about.consent}</T>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 18, paddingLeft: 38 }}>
              <TextLink label={copy.membership.terms} muted onPress={() => router.push('/terms')} />
              <TextLink label={copy.membership.privacy} muted onPress={() => router.push('/privacy')} />
            </View>
          </View>
        ) : null}
        {err ? <T v="caption" color={c.danger}>{err}</T> : null}
        {!ok ? <T v="caption" faint>{copy.about.incomplete}</T> : null}
      </Stack>
    </Screen>
  );
}
