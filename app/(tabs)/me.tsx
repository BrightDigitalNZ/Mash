// Me. Own profile as others see it, shareable card, membership, reset, survey.
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';

import { PRICE_LABEL, SURVEY_URL } from '../../config';
import { Avatar, Button, Card, Pill, Row, Screen, Sheet, Stack, T, Toggle, Wordmark, useTheme } from '@/components/ui';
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

  return (
    <Screen>
      <Wordmark size={28} />
      <Stack gap={14} style={{ marginTop: 16 }}>
        {you ? (
          <Card onPress={() => router.push('/intro/you')} accessibilityLabel={copy.me.viewAs}>
            <Row gap={14}>
              <Avatar id={you.photos[0]} size={56} initial={you.firstName[0]} />
              <Stack gap={2} style={{ flex: 1 }}>
                <T v="heading">{you.firstName}, {you.age}</T>
                <T v="caption" muted>{copy.me.viewAs} ›</T>
              </Stack>
            </Row>
            {approved.length ? <Row style={{ marginTop: 12 }}><Pill label={copy.friends.introducedBy(approved.map((v) => v.matchmakerFirstName))} small /></Row> : null}
          </Card>
        ) : (
          <Card>
            <T muted>{copy.me.notSetUp}</T>
            <Button label={copy.me.setUp} small style={{ marginTop: 12 }} onPress={() => router.push('/signup/hook')} />
          </Card>
        )}
        {you ? <Button label={copy.me.edit} variant="secondary" onPress={() => router.push('/signup/profile')} /> : null}

        {you ? <Toggle label={copy.me.card} note={copy.me.cardNote} value={you.shareableCardOn} onValueChange={(v) => services.profile.setShareableCard(v)} /> : null}
        {you?.shareableCardOn ? (
          <Card style={{ borderWidth: 1, borderColor: c.accent }}>
            <Row gap={12}>
              <Avatar id={you.photos[0]} size={40} initial={you.firstName[0]} />
              <Stack gap={2} style={{ flex: 1 }}>
                <T v="bodyStrong">{you.firstName}, {you.age}</T>
                <T v="caption" muted numberOfLines={2}>{approved[0] ? `“${approved[0].line}”` : you.blurb}</T>
              </Stack>
            </Row>
            <T v="caption" faint style={{ marginTop: 8 }}>{copy.me.cardPreview}</T>
          </Card>
        ) : null}

        <Card>
          <T v="captionStrong" muted>{copy.me.membership}</T>
          <T style={{ marginTop: 4 }}>{membership.status === 'paid' ? copy.me.paid(PRICE_LABEL) : copy.me.free}</T>
        </Card>

        <Toggle label={copy.me.theme} value={scheme === 'dark'} onValueChange={(v) => setScheme(v ? 'dark' : 'light')} />

        <Button label={copy.membership.terms} variant="ghost" onPress={() => router.push('/terms')} />
        <Button label={copy.membership.privacy} variant="ghost" onPress={() => router.push('/privacy')} />
        <Button label={copy.me.survey} variant="secondary" onPress={survey} />
        <Button label={copy.me.reset} variant="danger" onPress={askReset} />
      </Stack>
      <Sheet visible={confirm} title={copy.me.reset} body={copy.me.resetConfirm} cta={copy.me.reset} onClose={() => { setConfirm(false); reset(); }} />
    </Screen>
  );
}
