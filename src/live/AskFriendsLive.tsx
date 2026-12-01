// Ask your friends, for real. Each tap makes one private link and opens the phone's share
// sheet, so the message goes from the person's own phone to whoever they choose. The list
// underneath shows what has happened to each link: sent, opened, replied.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button, Card, Fact, Row, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { sayError } from '@/live/api';
import { shareText } from '@/lib/share';
import { useAsks, useVouches } from '@/services';
import { account, sync } from '@/services/live';
import { fonts, radius } from '@/theme';

export function AskFriendsLive() {
  const { c } = useTheme();
  const asks = useAsks().filter((a) => a.kind === 'ask');
  const vouches = useVouches();
  const [body, setBody] = useState<string>(copy.friends.messageBody);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => { sync().catch(() => {}); }, []);

  const ask = async () => {
    setBusy(true); setNote(null);
    try {
      const { url } = await account.createAsk();
      const r = await shareText(`Hey! ${body.trim()} ${url}`);
      setNote(r === 'copied' ? copy.share.copied : r === 'unavailable' ? copy.share.unavailable : null);
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };
  const label = (state: string) => (state === 'replied' ? copy.asks.replied : state === 'opened' ? copy.asks.opened : state === 'expired' ? copy.asks.expired : state === 'cancelled' ? copy.asks.cancelled : copy.asks.sent);
  const waiting = vouches.filter((v) => v.status === 'pending').length;

  return (
    <Screen
      back
      footer={
        <>
          <Button label={asks.length ? copy.asks.another : copy.asks.first} loading={busy} disabled={body.trim().length < 10} onPress={ask} />
          {vouches.length ? <Button label={waiting ? copy.asks.read(waiting) : copy.asks.seeLines} variant="secondary" onPress={() => router.push('/signup/replies')} /> : <Button label={copy.asks.later} variant="ghost" onPress={() => router.replace('/(tabs)/intros')} />}
        </>
      }
    >
      <Stack gap={16}>
        <T v="title">{copy.friends.title}</T>
        <T muted>{copy.asks.body}</T>
        <T v="caption" color={c.accent}>{copy.friends.privacy}</T>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="captionStrong" muted>{copy.friends.messageLabel}</T>
            <Button label={editing ? copy.friends.doneEditing : copy.friends.editMessage} small variant="ghost" onPress={() => setEditing((e) => !e)} />
          </Row>
          {editing ? (
            <TextInput value={body} onChangeText={setBody} multiline accessibilityLabel={copy.friends.messageLabel} style={{ minHeight: 150, marginTop: 6, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.background, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }} />
          ) : (
            <T v="caption" muted numberOfLines={3} style={{ marginTop: 4 }}>Hey! {body.trim()}</T>
          )}
        </Card>
        {note ? <T v="caption" color={c.accent}>{note}</T> : null}
        {asks.length ? (
          <View>
            <T v="label" muted>{copy.asks.listTitle(asks.length).toUpperCase()}</T>
            {asks.map((a, n) => (
              <Row key={a.id} style={{ justifyContent: 'space-between', minHeight: 46, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <T v="bodyMedium">{copy.asks.item(asks.length - n)}</T>
                <Row gap={14}>
                  <T v="captionStrong" color={a.state === 'replied' ? c.success : a.state === 'opened' ? c.accent : c.textMuted}>{label(a.state)}</T>
                  {a.state === 'sent' || a.state === 'opened' ? <Button label={copy.asks.cancel} small variant="ghost" onPress={() => account.cancelAsk(a.id).catch(() => {})} accessibilityLabel={`${copy.asks.cancel} ${copy.asks.item(asks.length - n)}`} /> : null}
                </Row>
              </Row>
            ))}
          </View>
        ) : null}
        {asks.length ? <Fact {...copy.facts.asked} /> : null}
      </Stack>
    </Screen>
  );
}
