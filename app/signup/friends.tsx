// Ask your friends. A simulated address book (people already on Crux first), a draft
// message per friend that the single can edit and send, and their real link for real
// friends. Replies are not shown here: asking and hearing back are separate moments.
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { MIN_VOUCHES, PROTOTYPE_URL } from '../../config';
import { Avatar, Button, Card, Overlay, Row, Screen, Sim, Stack, T, Tick, useTheme } from '@/components/ui';
import { MATCHMAKERS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useAsked, useContactsAllowed, useDraft, useVouches } from '@/services';
import { fonts, radius } from '@/theme';

export default function AskFriends() {
  const { c } = useTheme();
  const d = useDraft();
  const asked = useAsked();
  const vouches = useVouches();
  const allowed = useContactsAllowed();
  const [openId, setOpenId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/introduce?for=${encodeURIComponent(d.firstName.trim() || 'me')}&g=${d.gender ?? ''}&w=${d.wantsToMeet ?? ''}` : '(link to the prototype)';
  const enough = asked.length >= MIN_VOUCHES;

  const open = (id: string, name: string) => {
    setOpenId(id);
    setMessage(`${copy.friends.message(name)} ${link}`);
  };
  const send = async (id: string) => {
    await services.vouch.ask(id, message);
    setOpenId(null);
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
    const isOpen = openId === m.id;
    return (
      <View key={m.id} style={isOpen ? { backgroundColor: c.card, borderRadius: radius.lg, padding: 12 } : undefined}>
        <Row style={{ justifyContent: 'space-between', minHeight: 52 }}>
          <Row gap={12} style={{ flex: 1 }}>
            <Avatar initial={m.firstName[0]} size={40} />
            <View style={{ flex: 1 }}>
              <T v="bodyMedium" numberOfLines={1}>{m.firstName} {m.lastName}</T>
              {m.onCrux ? <T v="caption" color={c.accent}>{copy.friends.onCruxTag}</T> : null}
            </View>
          </Row>
          {replied ? <T v="captionStrong" color={c.success}>{copy.friends.replied} ✓</T>
            : isAsked ? <T v="captionStrong" color={c.success}>{copy.friends.asked} ✓</T>
            : !isOpen ? <Button label={copy.friends.ask} small variant="secondary" onPress={() => open(m.id, m.firstName)} accessibilityLabel={`Ask ${m.firstName}`} />
            : <Button label={copy.cancel} small variant="ghost" onPress={() => setOpenId(null)} />}
        </Row>
        {isOpen ? (
          <Stack gap={10} style={{ marginTop: 8 }}>
            <T v="captionStrong" muted>{copy.friends.draftLabel(m.firstName)}</T>
            <TextInput
              value={message}
              onChangeText={setMessage}
              multiline
              accessibilityLabel={copy.friends.draftLabel(m.firstName)}
              style={{ minHeight: 150, borderRadius: radius.md, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.background, color: c.text, padding: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' }}
            />
            <Button label={copy.friends.send(m.firstName)} onPress={() => send(m.id)} disabled={message.trim().length < 10} />
            <Sim>{copy.friends.sendSim}</Sim>
          </Stack>
        ) : null}
      </View>
    );
  };

  // Like a phone's address book: people already on Crux first, then everyone else A to Z,
  // with a search box.
  const term = search.trim().toLowerCase();
  const found = MATCHMAKERS.filter((m) => !term || `${m.firstName} ${m.lastName}`.toLowerCase().includes(term));
  const onCrux = found.filter((m) => m.onCrux);
  const others = found.filter((m) => !m.onCrux).sort((a, b) => a.firstName.localeCompare(b.firstName));
  const letters = [...new Set(others.map((m) => m.firstName[0]))];

  return (
    <View style={{ flex: 1 }}>
      <Screen back footer={<Button label={enough ? copy.friends.skip : copy.friends.needTwo} disabled={!enough} onPress={skipAhead} />}>
        <Stack gap={16}>
          <T v="title">{copy.friends.title}</T>
          <T muted>{copy.friends.body}</T>

          {asked.length > 0 ? (
            <Card style={{ borderWidth: 1.5, borderColor: c.accent }}>
              <T v="bodyStrong">{copy.friends.waitTitle}</T>
              <T v="caption" muted style={{ marginTop: 4 }}>{copy.friends.waitBody}</T>
            </Card>
          ) : null}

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
            <T v="caption" muted style={{ marginTop: 4 }}>{PROTOTYPE_URL ? `${PROTOTYPE_URL.replace(/^https?:\/\//, '')}/introduce` : 'meetoncrux.com/i/you'}</T>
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
