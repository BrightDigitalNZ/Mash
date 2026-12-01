// Ask your friends. A simulated address book (people already on Crux first). Tapping a
// friend picks them, one message goes to everyone picked, and one button sends it. An
// earlier version made each friend a separate open, edit and send, and a tester who had
// "added 2 people" could not move on. Replies are not shown here: asking and hearing back
// are separate moments.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { MIN_VOUCHES, PROTOTYPE_URL } from '../../config';
import { Avatar, Button, Card, Fact, Overlay, Row, Screen, Sim, Stack, T, Tick, useTheme } from '@/components/ui';
import { MATCHMAKERS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { linkTo } from '@/lib/linkData';
import { LIVE } from '@/live/api';
import { AskFriendsLive } from '@/live/AskFriendsLive';
import { shareText } from '@/lib/share';
import { services, useAsked, useContactsAllowed, useDraft, useVouches } from '@/services';
import { fonts, radius } from '@/theme';

function AskFriendsDemo() {
  const { c } = useTheme();
  const d = useDraft();
  const asked = useAsked();
  const vouches = useVouches();
  const allowed = useContactsAllowed();
  const [picked, setPicked] = useState<string[]>([]);
  const [body, setBody] = useState<string>(copy.friends.messageBody);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const link = linkTo('/introduce', { for: d.firstName.trim() || 'me', g: d.gender ?? undefined, w: d.wantsToMeet ?? undefined });
  const enough = asked.length >= MIN_VOUCHES;
  const total = asked.length + picked.length;
  const firstPicked = MATCHMAKERS.find((m) => m.id === picked[0])?.firstName ?? MATCHMAKERS[0].firstName;

  const toggle = (id: string) => setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const sendAll = async () => {
    for (const id of picked) {
      const m = MATCHMAKERS.find((x) => x.id === id);
      if (m) await services.vouch.ask(id, `${copy.friends.greeting(m.firstName)} ${body.trim()} ${link}`);
    }
    setPicked([]);
    setEditing(false);
  };
  const share = async () => {
    const r = await shareText(`${copy.friends.shareText} ${link}`);
    if (r === 'copied') setToast(copy.share.copied);
    if (r === 'unavailable') setToast(copy.share.unavailable);
  };
  const skipAhead = () => {
    services.vouch.receiveReplies();
    router.push('/signup/replies');
  };

  const row = (m: (typeof MATCHMAKERS)[number]) => {
    const replied = vouches.some((v) => v.matchmakerFirstName === m.firstName);
    const isAsked = asked.includes(m.id);
    const on = picked.includes(m.id);
    const done = replied || isAsked;
    return (
      <Pressable
        key={m.id}
        onPress={done ? undefined : () => toggle(m.id)}
        disabled={done}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on || done, disabled: done }}
        accessibilityLabel={`Ask ${m.firstName}`}
        style={({ pressed }) => [{ borderRadius: radius.lg, paddingHorizontal: 10, backgroundColor: on ? c.card : 'transparent', opacity: pressed ? 0.8 : 1 }]}
      >
        <Row style={{ justifyContent: 'space-between', minHeight: 56 }}>
          <Row gap={12} style={{ flex: 1 }}>
            <Avatar initial={m.firstName[0]} size={40} />
            <View style={{ flex: 1 }}>
              <T v="bodyMedium" numberOfLines={1}>{m.firstName} {m.lastName}</T>
              {m.onCrux ? <T v="caption" color={c.accent}>{copy.friends.onCruxTag}</T> : null}
            </View>
          </Row>
          {replied ? <T v="captionStrong" color={c.success}>{copy.friends.replied} ✓</T>
            : isAsked ? <T v="captionStrong" color={c.success}>{copy.friends.asked} ✓</T>
            : (
              <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: on ? c.accent : c.secondaryBorder, backgroundColor: on ? c.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <T v="captionStrong" color={c.background}>✓</T> : null}
              </View>
            )}
        </Row>
      </Pressable>
    );
  };

  // Like a phone's address book: people already on Crux first, then everyone else A to Z,
  // with a search box.
  const term = search.trim().toLowerCase();
  const found = MATCHMAKERS.filter((m) => !term || `${m.firstName} ${m.lastName}`.toLowerCase().includes(term));
  const onCrux = found.filter((m) => m.onCrux);
  const others = found.filter((m) => !m.onCrux).sort((a, b) => a.firstName.localeCompare(b.firstName));
  const letters = [...new Set(others.map((m) => m.firstName[0]))];
  // Everyone who can still be asked, for "Select all".
  const open = MATCHMAKERS.filter((m) => !asked.includes(m.id) && !vouches.some((v) => v.matchmakerFirstName === m.firstName));
  const allPicked = open.length > 0 && picked.length === open.length;

  return (
    <View style={{ flex: 1 }}>
      <Screen
        back
        footer={
          picked.length > 0
            ? <Button label={total >= MIN_VOUCHES ? copy.friends.sendAll(picked.length) : copy.friends.pickMore()} disabled={total < MIN_VOUCHES || body.trim().length < 10} onPress={sendAll} />
            : <Button label={enough ? copy.friends.skip : copy.friends.needTwo} disabled={!enough} onPress={skipAhead} />
        }
      >
        <Stack gap={16}>
          <T v="title">{copy.friends.title}</T>
          <T muted>{copy.friends.body}</T>
          <T v="caption" color={c.accent}>{copy.friends.privacy}</T>

          {asked.length > 0 ? (
            <Card style={{ borderWidth: 1.5, borderColor: c.accent }}>
              <T v="bodyStrong">{copy.friends.waitTitle}</T>
              <T v="caption" muted style={{ marginTop: 4 }}>{copy.friends.waitBody}</T>
            </Card>
          ) : null}
          {asked.length > 0 ? <Fact {...copy.facts.asked} /> : null}

          {/* One message for everyone picked. Shown before the list so it is clear what goes out. */}
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="captionStrong" muted>{copy.friends.messageLabel}</T>
              <Button label={editing ? copy.friends.doneEditing : copy.friends.editMessage} small variant="ghost" onPress={() => setEditing((e) => !e)} />
            </Row>
            {editing ? (
              <TextInput
                value={body}
                onChangeText={setBody}
                multiline
                accessibilityLabel={copy.friends.messageLabel}
                style={{ minHeight: 150, marginTop: 6, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.background, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }}
              />
            ) : (
              <T v="caption" muted numberOfLines={2} style={{ marginTop: 4 }}>{copy.friends.greeting(firstPicked)} {body.trim()}</T>
            )}
            {editing ? <T v="caption" faint style={{ marginTop: 8 }}>{copy.friends.messageNote} {copy.friends.sendSim}</T> : null}
          </Card>

          {allowed ? (
            <>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={copy.friends.search}
                placeholderTextColor={c.placeholder}
                accessibilityLabel={copy.friends.search}
                autoCorrect={false}
                enterKeyHint="search"
                style={{ minHeight: 46, borderRadius: radius.pill, backgroundColor: c.field, borderWidth: 1.5, borderColor: c.border, color: c.text, paddingHorizontal: 18, fontFamily: fonts.regular, fontSize: 16 }}
              />
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="captionStrong" muted>{copy.friends.picked(picked.length)}</T>
                <Pressable onPress={() => setPicked(allPicked ? [] : open.map((m) => m.id))} accessibilityRole="button" accessibilityLabel={allPicked ? copy.friends.clearAll : copy.friends.selectAll} hitSlop={10}>
                  <T v="captionStrong" color={c.accent}>{allPicked ? copy.friends.clearAll : copy.friends.selectAll}</T>
                </Pressable>
              </Row>
              {onCrux.length ? (
                <Stack gap={4}>
                  <T v="label" color={c.accent}>{copy.friends.onCrux.toUpperCase()}</T>
                  {onCrux.map(row)}
                </Stack>
              ) : null}
              {letters.map((letter) => (
                <Stack key={letter} gap={4}>
                  <T v="label" muted style={{ borderBottomWidth: 1, borderBottomColor: c.border, paddingBottom: 4 }}>{letter}</T>
                  {others.filter((m) => m.firstName[0] === letter).map(row)}
                </Stack>
              ))}
              <Card>
                <T v="bodyStrong">{copy.friends.liveTitle}</T>
                <Stack gap={6} style={{ marginTop: 8 }}>{copy.friends.live.map((x) => <Tick key={x}>{x}</Tick>)}</Stack>
                <View style={{ height: 8 }} />
                <Sim>{copy.friends.contactsSim}</Sim>
              </Card>
            </>
          ) : allowed === false ? (
            <Card>
              <T muted>{copy.friends.noContacts}</T>
              <Button label={copy.friends.showContacts} small variant="secondary" style={{ marginTop: 12 }} onPress={() => services.auth.allowContacts(true)} />
            </Card>
          ) : null}

          <Card onPress={share} accessibilityLabel={copy.friends.share}>
            <T v="bodyStrong">🔗  {copy.friends.share}</T>
            <T v="caption" muted style={{ marginTop: 4 }}>{copy.friends.shareNote}</T>
          </Card>
          {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        </Stack>
      </Screen>

      {/* The address book prompt. Simulated: nothing is read from the device. */}
      <Overlay visible={allowed === null}>
        <Card style={{ paddingBottom: 0, paddingHorizontal: 0 }}>
          <View style={{ paddingHorizontal: 20 }}>
            <T v="heading" center>{copy.friends.permTitle}</T>
            <T muted center style={{ marginTop: 8 }}>{copy.friends.permBody}</T>
            <T v="caption" faint center style={{ marginTop: 10 }}>{copy.friends.permSim}</T>
          </View>
          <View style={{ flexDirection: 'row', marginTop: 18, borderTopWidth: 1, borderTopColor: c.border }}>
            <View style={{ flex: 1, borderRightWidth: 1, borderRightColor: c.border }}>
              <Button label={copy.friends.permDeny} variant="ghost" onPress={() => services.auth.allowContacts(false)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label={copy.friends.permAllow} variant="ghost" onPress={() => services.auth.allowContacts(true)} />
            </View>
          </View>
        </Card>
      </Overlay>
    </View>
  );
}

// Real links in the live app, the made-up address book in the demo.
export default LIVE ? AskFriendsLive : AskFriendsDemo;
