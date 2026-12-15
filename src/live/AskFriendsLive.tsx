// Ask your friends, for real. One job on this screen: type a friend's name and send them
// their link. Everything else is kept quiet: one text size for reading, one for small
// print, and colour only where something can be tapped.
//
// The friend's name is typed so the list can say who has opened their link. It stays on
// this phone and is never sent to Nudge.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button, Field, Screen, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { sayError, withTester } from '@/live/api';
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
      const r = await shareText(`Hey ${name}! ${body.trim()} ${withTester(url)}`);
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
      <Stack gap={24}>
        <Stack gap={10}>
          <T v="title">{copy.asks.title}</T>
          <T muted>{copy.asks.body}</T>
        </Stack>

        <Stack gap={10}>
          <Field label={copy.asks.friendName} value={friend} onChangeText={setFriend} placeholder="e.g. Priya" autoCapitalize="words" autoCorrect={false} maxLength={20} />
          <T v="caption" muted>{copy.asks.tip}</T>
        </Stack>

        {/* The message is ready to go. It only opens up if someone wants to change it. */}
        {editing ? (
          <Stack gap={8}>
            <TextInput value={body} onChangeText={setBody} multiline accessibilityLabel={copy.friends.messageLabel} style={{ minHeight: 150, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.field, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }} />
            <Quiet label={copy.friends.doneEditing} onPress={() => setEditing(false)} />
          </Stack>
        ) : (
          <Quiet label={copy.asks.seeMessage} onPress={() => setEditing(true)} />
        )}

        {note ? <T v="caption" muted>{note}</T> : null}

        {asks.length ? (
          <View>
            <T v="caption" muted>{copy.asks.listTitle()}</T>
            {asks.map((a, n) => (
              <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, borderBottomWidth: 1, borderBottomColor: c.border }}>
                <T>{labels[a.id] || copy.asks.item(asks.length - n)}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                  <T v="caption" muted>{label(a.state)}</T>
                  {a.state === 'sent' || a.state === 'opened' ? <Quiet label={copy.asks.cancel} onPress={() => account.cancelAsk(a.id).catch(() => {})} accessibilityLabel={`${copy.asks.cancel} ${labels[a.id] || copy.asks.item(asks.length - n)}`} /> : null}
                </View>
              </View>
            ))}
            <T v="caption" muted style={{ marginTop: 12 }}>{live < 2 ? copy.asks.askSecond : copy.asks.waitNote}</T>
          </View>
        ) : null}
      </Stack>
    </Screen>
  );
}

// A plain text link: the one place colour is used on this screen.
function Quiet({ label, onPress, accessibilityLabel }: { label: string; onPress: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} hitSlop={10} style={({ pressed }) => ({ alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}>
      <T v="caption" color={c.accent}>{label}</T>
    </Pressable>
  );
}
