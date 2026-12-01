// Me. Own profile, then one plain list: open to being suggested, membership, the guarantee,
// terms, privacy and dark mode. Then the survey and reset.
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Switch, View } from 'react-native';

import { PRICE_LABEL, SURVEY_URL } from '../../config';
import { Avatar, Button, Card, Row, Screen, Sheet, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, setScheme, useApprovedVouches, useMembership, useScheme, useYou } from '@/services';

export default function Me() {
  const { c } = useTheme();
  const you = useYou();
  const scheme = useScheme();
  const membership = useMembership();
  const approved = useApprovedVouches();
  const [confirm, setConfirm] = useState(false);

  const reset = async () => {
    await services.auth.resetDemo();
    router.dismissAll?.();
    router.replace('/');
  };
  const askReset = () => {
    if (Platform.OS === 'web') { setConfirm(true); return; }
    Alert.alert(copy.me.reset, copy.me.resetConfirm, [{ text: copy.cancel, style: 'cancel' }, { text: copy.me.reset, style: 'destructive', onPress: reset }]);
  };
  const survey = () => {
    if (!SURVEY_URL) { router.push('/end'); return; }
    Linking.openURL(SURVEY_URL).catch(() => {});
  };

  const join = membership.status !== 'paid';
  return (
    <Screen>
      <Wordmark size={26} />
      <Stack gap={20} style={{ marginTop: 16 }}>
        {you ? (
          <Card>
            <Row gap={14}>
              <Avatar id={you.photos[0]} size={56} initial={you.firstName[0]} />
              <Stack gap={2} style={{ flex: 1 }}>
                <T v="heading">{you.firstName}, {you.age}</T>
                {approved.length ? <T v="caption" muted>{copy.friends.introducedBy(approved.map((v) => v.matchmakerFirstName))}</T> : null}
              </Stack>
            </Row>
            <Row gap={10} style={{ marginTop: 14 }}>
              <Button label={copy.me.edit} small variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/signup/profile')} />
              <Button label={copy.me.viewAs} small variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/intro/you')} />
            </Row>
          </Card>
        ) : (
          <Card>
            <T muted>{copy.me.notSetUp}</T>
            <Button label={copy.me.setUp} small style={{ marginTop: 12 }} onPress={() => router.push('/signup/hook')} />
          </Card>
        )}

        {/* One plain list, like a phone's settings, instead of a stack of coloured boxes. */}
        <View>
          {you ? <Line label={copy.me.card} note={copy.me.cardNote} right={<Switch value={you.shareableCardOn} onValueChange={(v) => services.profile.setShareableCard(v)} accessibilityLabel={copy.me.card} trackColor={{ true: c.accent, false: c.border }} />} /> : null}
          <Line label={copy.me.membership} note={join ? copy.me.free : copy.me.paid(PRICE_LABEL)} onPress={join ? () => router.push('/membership') : undefined} right={join ? <T v="captionStrong" color={c.accent}>{copy.me.join} ›</T> : undefined} />
          <Line label={copy.membership.guaranteeLink} onPress={() => router.push('/guarantee')} />
          <Line label={copy.membership.terms} onPress={() => router.push('/terms')} />
          <Line label={copy.membership.privacy} onPress={() => router.push('/privacy')} />
          <Line label={copy.me.theme} last right={<Switch value={scheme === 'dark'} onValueChange={(v) => setScheme(v ? 'dark' : 'light')} accessibilityLabel={copy.me.theme} trackColor={{ true: c.accent, false: c.border }} />} />
        </View>

        <Button label={copy.me.survey} variant="secondary" onPress={survey} />
        <Pressable onPress={askReset} accessibilityRole="button" accessibilityLabel={copy.me.reset} hitSlop={10} style={{ alignSelf: 'center' }}>
          <T v="captionStrong" color={c.danger}>{copy.me.reset}</T>
        </Pressable>
      </Stack>
      <Sheet visible={confirm} title={copy.me.reset} body={copy.me.resetConfirm} cta={copy.me.reset} onClose={() => { setConfirm(false); reset(); }} />
    </Screen>
  );
}

// One row of the list: a label, an optional line of small print, and a switch, a link word
// or an arrow on the right.
function Line({ label, note, right, onPress, last }: { label: string; note?: string; right?: ReactNode; onPress?: () => void; last?: boolean }) {
  const { c } = useTheme();
  const body = (
    <View style={{ paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.border }}>
      <Row style={{ justifyContent: 'space-between', minHeight: 24 }}>
        <T v="bodyMedium" style={{ flex: 1 }}>{label}</T>
        {right ?? (onPress ? <T muted>›</T> : null)}
      </Row>
      {note ? <T v="caption" muted style={{ marginTop: 4, paddingRight: 56 }}>{note}</T> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      {body}
    </Pressable>
  );
}
