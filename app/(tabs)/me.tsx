// Profile. Own profile, then a short list: membership, tell a friend, and two groups that
// open when tapped. Settings holds the switches. Help and legal holds feedback, the guarantee,
// terms and privacy. Then the survey and reset, which are for the prototype only.
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Switch, TextInput, View } from 'react-native';

import { LIVE_APP_URL, PRICE_LABEL, PROTOTYPE_URL, SURVEY_URL } from '../../config';
import { Avatar, Button, Card, Overlay, Row, Screen, Sheet, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { LIVE, withTester } from '@/live/api';
import { account } from '@/services/live';
import { fonts, radius, spacing } from '@/theme';
import { services, setScheme, useApprovedVouches, useMembership, useReadReceipts, useScheme, useToken, useYou } from '@/services';

export default function Me() {
  const { c } = useTheme();
  const you = useYou();
  const scheme = useScheme();
  const membership = useMembership();
  const approved = useApprovedVouches();
  const receipts = useReadReceipts();
  const token = useToken();
  const [confirm, setConfirm] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [open, setOpen] = useState<'settings' | 'help' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const download = async () => {
    try {
      const data = await account.exportData();
      const r = await shareText(JSON.stringify(data, null, 2));
      setDownloaded(r === 'copied');
    } catch { /* nothing to show */ }
  };
  const tell = async () => {
    const r = await shareText(`${copy.me.tellText} ${LIVE ? withTester(LIVE_APP_URL + '/') : PROTOTYPE_URL}`);
    setToast(r === 'copied' ? copy.share.copied : r === 'unavailable' ? copy.share.unavailable : null);
  };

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
    <View style={{ flex: 1 }}>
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
            <Button label={copy.me.setUp} small style={{ marginTop: 12 }} onPress={() => router.push(LIVE && token ? '/signup/about' : '/signup/hook')} />
          </Card>
        )}

        {/* A short list. Switches and the legal pages are folded away until asked for. */}
        <View>
          <Line label={copy.me.membership} note={join ? copy.me.free : copy.me.paid(PRICE_LABEL)} onPress={join ? () => router.push('/membership') : undefined} right={join ? <T v="captionStrong" color={c.accent}>{copy.me.join} ›</T> : undefined} />
          <Line label={copy.me.tell} note={toast ?? copy.me.tellNote} onPress={tell} />
          <Line label={copy.me.settings} onPress={() => setOpen(open === 'settings' ? null : 'settings')} right={<T muted>{open === 'settings' ? '⌃' : '⌄'}</T>} button />
          {open === 'settings' ? (
            <View style={{ paddingLeft: spacing.md }}>
              {you && !LIVE ? <Line label={copy.me.card} note={copy.me.cardNote} right={<Switch value={you.shareableCardOn} onValueChange={(v) => services.profile.setShareableCard(v)} accessibilityLabel={copy.me.card} trackColor={{ true: c.accent, false: c.border }} />} /> : null}
              <Line label={copy.me.receipts} note={copy.me.receiptsNote} right={<Switch value={receipts} onValueChange={(v) => services.chat.setReadReceipts(v)} accessibilityLabel={copy.me.receipts} trackColor={{ true: c.accent, false: c.border }} />} />
              <Line label={copy.me.theme} right={<Switch value={scheme === 'dark'} onValueChange={(v) => setScheme(v ? 'dark' : 'light')} accessibilityLabel={copy.me.theme} trackColor={{ true: c.accent, false: c.border }} />} />
            </View>
          ) : null}
          <Line label={copy.me.help} last={open !== 'help'} onPress={() => setOpen(open === 'help' ? null : 'help')} right={<T muted>{open === 'help' ? '⌃' : '⌄'}</T>} button />
          {open === 'help' ? (
            <View style={{ paddingLeft: spacing.md }}>
              <Line label={copy.me.feedback} onPress={() => { setSent(false); setFeedback(true); }} />
              {LIVE ? <Line label={copy.me.download} note={downloaded ? copy.me.downloaded : undefined} onPress={download} /> : null}
              <Line label={copy.membership.guaranteeLink} onPress={() => router.push('/guarantee')} />
              <Line label={copy.membership.terms} onPress={() => router.push('/terms')} />
              <Line label={copy.membership.privacy} last={!LIVE} onPress={() => router.push('/privacy')} />
              {LIVE ? <Line label={copy.me.deleteAccount} last onPress={() => setDeleting(true)} /> : null}
            </View>
          ) : null}
        </View>

        {LIVE ? null : <Button label={copy.me.survey} variant="secondary" onPress={survey} />}
        <Pressable onPress={LIVE ? () => { account.signOut().then(() => router.replace('/')); } : askReset} accessibilityRole="button" accessibilityLabel={LIVE ? copy.me.signOut : copy.me.reset} hitSlop={10} style={{ alignSelf: 'center' }}>
          <T v="captionStrong" color={LIVE ? c.textMuted : c.danger}>{LIVE ? copy.me.signOut : copy.me.reset}</T>
        </Pressable>
      </Stack>
    </Screen>
    <Overlay visible={deleting} onDismiss={() => setDeleting(false)}>
      <View style={{ backgroundColor: c.card, borderRadius: radius.xl, padding: spacing.xl, gap: 12 }} accessibilityViewIsModal>
        <T v="heading">{copy.me.deleteTitle}</T>
        <T muted>{copy.me.deleteBody}</T>
        <Button label={copy.me.deleteCta} variant="danger" onPress={() => { account.deleteAccount().then(() => router.replace('/')).catch(() => setDeleting(false)); }} />
        <Button label={copy.cancel} variant="ghost" small onPress={() => setDeleting(false)} />
      </View>
    </Overlay>
    <Sheet visible={confirm} title={copy.me.reset} body={copy.me.resetConfirm} cta={copy.me.reset} onClose={() => { setConfirm(false); reset(); }} />
    <Overlay visible={feedback} onDismiss={() => setFeedback(false)}>
      <View style={{ backgroundColor: c.card, borderRadius: radius.xl, padding: spacing.xl, gap: 12 }} accessibilityViewIsModal>
        <T v="heading">{sent ? copy.me.feedbackThanks : copy.me.feedbackTitle}</T>
        {sent ? (
          <Button label={copy.report.done} onPress={() => setFeedback(false)} />
        ) : (
          <>
            <TextInput value={note} onChangeText={setNote} multiline placeholder={copy.me.feedbackPlaceholder} placeholderTextColor={c.placeholder} accessibilityLabel={copy.me.feedbackTitle} style={{ minHeight: 110, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.background, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, textAlignVertical: 'top' }} />
            <Button label={copy.me.feedbackSend} disabled={note.trim().length < 3} onPress={() => { if (LIVE) account.sendFeedback(note.trim()).catch(() => {}); setNote(''); setSent(true); }} />
            <Button label={copy.cancel} variant="ghost" small onPress={() => setFeedback(false)} />
            {LIVE ? null : <T v="caption" faint>{copy.me.feedbackSim}</T>}
          </>
        )}
      </View>
    </Overlay>
    </View>
  );
}

// One row of the list: a label, an optional line of small print, and a switch, a link word
// or an arrow on the right.
function Line({ label, note, right, onPress, last, button }: { label: string; note?: string; right?: ReactNode; onPress?: () => void; last?: boolean; button?: boolean }) {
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
    <Pressable onPress={onPress} accessibilityRole={button ? 'button' : 'link'} accessibilityLabel={label} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      {body}
    </Pressable>
  );
}
