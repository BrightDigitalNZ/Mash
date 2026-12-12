// Ask your friends, for real. The ask that works is the one made in person first, so this
// screen says so and gives the words. Then one private link per friend, sent from the
// person's own phone. The friend's name is typed only so the list below can say who has
// opened theirs: it stays on this phone and is never sent to Nudge.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button, Card, Fact, Field, Row, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { sayError } from '@/live/api';
import { shareText } from '@/lib/share';
import { useAsks, useVouches } from '@/services';
import { account, sync } from '@/services/live';
import { useStore } from '@/store';
import { fonts, radius } from '@/theme';

export function AskFriendsLive() {
  const { c } = useTheme();
  const asks = useAsks().filter((a) => a.kind === 'ask');
  const labels = useStore((s) => s.askLabels) ?? {};
  const vouches = useVouches();
  const [friend, setFriend] = useState('');
  const [body, setBody] = useState<string>(copy.friends.messageBody);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => { sync().catch(() => {}); }, []);

  const name = friend.trim();
  const ask = async () => {
    setBusy(true); setNote(null);
    try {
      const { id, url } = await account.createAsk();
      useStore.getState().patch((s) => ({ askLabels: { ...(s.askLabels ?? {}), [id]: name } }));
      const r = await shareText(`Hey ${name}! ${body.trim()} ${url}`);
      setNote(r === 'copied' ? copy.asks.copied(name) : r === 'unavailable' ? copy.share.unavailable : null);
      setFriend('');
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };
  const label = (state: string) => (state === 'replied' ? copy.asks.replied : state === 'opened' ? copy.asks.opened : state === 'expired' ? copy.asks.expired : state === 'cancelled' ? copy.asks.cancelled : copy.asks.sent);
  const waiting = vouches.filter((v) => v.status === 'pending').length;
  const live = asks.filter((a) => a.state !== 'cancelled' && a.state !== 'expired').length;

  return (
    <Screen
      back
      footer={
        <>
          <Button label={name ? copy.asks.send(name) : copy.asks.sendNoName} loading={busy} disabled={!name || body.trim().length < 10} onPress={ask} />
          {vouches.length ? <Button label={waiting ? copy.asks.read(waiting) : copy.asks.seeLines} variant="secondary" onPress={() => router.push('/signup/replies')} /> : <Button label={copy.asks.later} variant="ghost" onPress={() => router.replace('/(tabs)/intros')} />}
        </>
      }
    >
      <Stack gap={16}>
        <T v="title">{copy.friends.title}</T>
        <T muted>{copy.asks.body}</T>
        <Card style={{ borderWidth: 1.5, borderColor: c.accent }}>
          <T v="bodyStrong">{copy.asks.inPersonTitle}</T>
          <T v="caption" muted style={{ marginTop: 4 }}>{copy.asks.inPersonBody}</T>
          <T v="quote" style={{ marginTop: 8 }}>{copy.asks.inPersonWords}</T>
        </Card>
        <Field label={copy.asks.friendName} value={friend} onChangeText={setFriend} placeholder="e.g. Priya" autoCapitalize="words" autoCorrect={false} maxLength={20} hint={copy.asks.friendNameHint} />
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="captionStrong" muted>{copy.friends.messageLabel}</T>
            <Button label={editing ? copy.friends.doneEditing : copy.friends.editMessage} small variant="ghost" onPress={() => setEditing((e) => !e)} />
          </Row>
          {editing ? (
            <TextInput value={body} onChangeText={setBody} multiline accessibilityLabel={copy.friends.messageLabel} style={{ minHeight: 150, marginTop: 6, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.background, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }} />
          ) : (
            <T v="caption" muted numberOfLines={3} style={{ marginTop: 4 }}>Hey {name || copy.asks.them}! {body.trim()}</T>
          )}
        </Card>
        <T v="caption" color={c.accent}>{copy.friends.privacy}</T>
        {note ? <T v="caption" color={c.accent}>{note}</T> : null}
        {asks.length ? (
          <View>
            <T v="label" muted>{copy.asks.listTitle(asks.length).toUpperCase()}</T>
            {asks.map((a, n) => (
              <Row key={a.id} style={{ justifyContent: 'space-between', minHeight: 46, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <T v="bodyMedium">{labels[a.id] || copy.asks.item(asks.length - n)}</T>
                <Row gap={14}>
                  <T v="captionStrong" color={a.state === 'replied' ? c.success : a.state === 'opened' ? c.accent : c.textMuted}>{label(a.state)}</T>
                  {a.state === 'sent' || a.state === 'opened' ? <Button label={copy.asks.cancel} small variant="ghost" onPress={() => account.cancelAsk(a.id).catch(() => {})} accessibilityLabel={`${copy.asks.cancel} ${labels[a.id] || copy.asks.item(asks.length - n)}`} /> : null}
                </Row>
              </Row>
            ))}
            <T v="caption" muted style={{ marginTop: 10 }}>{live < 2 ? copy.asks.askSecond : copy.asks.waitNote}</T>
          </View>
        ) : null}
        {asks.length ? <Fact {...copy.facts.asked} /> : null}
      </Stack>
    </Screen>
  );
}
