// I6. Chat. Words, voice messages and photos. Tap one of their messages to heart it. Read
// receipts show under your last message unless you have turned them off. Report or block
// from the top right. Replies are scripted, and voice and photos are simulated.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, Text, TextInput, View } from 'react-native';

import { ReportSheet } from '@/components/ReportSheet';
import { Avatar, BackChevron, Card, Photo, Row, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { services, useMatch, useMessages, usePlans, useReadReceipts } from '@/services';
import { brand, fonts, radius, spacing, TAP_TARGET } from '@/theme';
import type { ChatMessage } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Chat() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { match, intro, person } = useMatch(id);
  const messages = useMessages(id ?? '');
  const receipts = useReadReceipts();
  const plans = usePlans();
  const plan = plans.find((p) => p.matchId === id);
  const [text, setText] = useState('');
  const [report, setReport] = useState(false);
  const list = useRef<ScrollViewInstance>(null);

  // Live: fetch the conversation now, and again every few seconds while this screen is open.
  const matchId = match?.id;
  useEffect(() => {
    if (!matchId) return;
    const pull = () => { services.chat.open(matchId).catch(() => {}); };
    pull();
    if (!LIVE) return;
    const timer = setInterval(pull, 4000);
    return () => clearInterval(timer);
  }, [matchId]);
  useEffect(() => { list.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  if (!match || !intro || !person) return null;
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    services.chat.send(match.id, t).catch(() => setText(t));
  };
  // Your last message is "Read" once they have replied after it.
  const lastMine = [...messages].reverse().find((m) => m.from === 'me');
  const lastMineRead = LIVE ? !!lastMine?.read : !!lastMine && messages.indexOf(lastMine) < messages.length - 1;
  const iconButton = (glyph: string, label: string, onPress: () => void) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={({ pressed }) => [{ width: 40, height: TAP_TARGET + 4, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }]}>
      <Text style={{ fontSize: 22 }}>{glyph}</Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Row gap={12} style={{ paddingHorizontal: spacing.lg, height: 60 }}>
        <BackChevron onPress={() => router.replace('/(tabs)/chats')} />
        <Avatar id={person.photos[0]} size={36} initial={person.firstName[0]} />
        <Stack gap={0} style={{ flex: 1 }}>
          <T v="bodyStrong">{person.firstName}</T>
          <T v="caption" muted>{copy.chat.via(intro.viaMatchmaker)}</T>
        </Stack>
        <Pressable onPress={() => setReport(true)} accessibilityRole="button" accessibilityLabel={copy.report.open} hitSlop={10} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: c.text, fontSize: 22, lineHeight: 24 }}>⋯</Text>
        </Pressable>
      </Row>
      <ScrollView ref={list} style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.xl, gap: 12 }}>
        <Sim>{copy.chat.sim}</Sim>
        {LIVE && messages.length === 0 ? <T v="caption" faint center>{copy.chat.first}</T> : null}
        {messages.map((m) => <Bubble key={m.id} m={m} name={person.firstName} />)}
        {lastMine?.held ? <T v="caption" color={c.danger} style={{ alignSelf: 'flex-end', marginTop: -6 }}>{copy.chat.held}</T> : lastMine && receipts && (!LIVE || lastMine.read !== undefined) ? <T v="caption" faint style={{ alignSelf: 'flex-end', marginTop: -6 }}>{lastMineRead ? copy.chat.read : copy.chat.delivered}</T> : null}
        {messages.length >= 2 && !LIVE ? (
          <Card onPress={() => router.push(`/plan/${match.id}`)} accessibilityLabel={copy.chat.plan} style={{ marginTop: 6, borderWidth: 1, borderColor: c.accent }}>
            <T v="bodyStrong">📅  {plan ? `${plan.day}, ${plan.time} at ${plan.venue}` : copy.chat.plan}</T>
            <T v="caption" muted style={{ marginTop: 2 }}>{plan ? copy.plan.sent(person.firstName) : copy.chat.planSub}</T>
          </Card>
        ) : null}
      </ScrollView>
      <Row gap={4} style={{ paddingHorizontal: spacing.md, paddingTop: 8, paddingBottom: Math.max(insets.bottom, spacing.md) }}>
        {LIVE ? null : iconButton('📷', copy.chat.photo, () => services.chat.sendMedia(match.id, 'photo'))}
        {LIVE ? null : iconButton('🎤', copy.chat.voice, () => services.chat.sendMedia(match.id, 'voice'))}
        <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder={copy.chat.placeholder} placeholderTextColor={c.placeholder} accessibilityLabel={copy.chat.placeholder} returnKeyType="send" style={{ flex: 1, minWidth: 0, minHeight: 48, borderRadius: radius.pill, backgroundColor: c.field, color: c.text, paddingHorizontal: 16, marginRight: 4, fontFamily: fonts.regular, fontSize: 17, borderWidth: 1, borderColor: c.border }} />
        <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Send" style={({ pressed }) => [{ width: 48, height: TAP_TARGET + 4, borderRadius: 24, backgroundColor: c.primaryBg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 }]}>
          <Text style={{ color: c.primaryText, fontSize: 18 }}>➤</Text>
        </Pressable>
      </Row>
      <ReportSheet
        visible={report}
        name={person.firstName}
        via={intro.viaMatchmaker}
        onCancel={() => setReport(false)}
        onDone={(reason) => { setReport(false); services.chat.block(match.id, reason); router.replace('/(tabs)/chats'); }}
      />
    </KeyboardAvoidingView>
  );
}

// One message. Theirs can be hearted with a tap. The heart sits on the corner of the bubble.
function Bubble({ m, name }: { m: ChatMessage; name: string }) {
  const { c } = useTheme();
  const mine = m.from === 'me';
  const fg = mine ? c.primaryText : c.text;
  const inner = m.kind === 'photo' ? (
    <View style={{ width: 170 }}>
      <Photo id={m.photoId ?? 'you-1'} radiusValue={radius.md} label="Photo" />
    </View>
  ) : m.kind === 'voice' ? (
    <Row gap={10}>
      <T v="bodyStrong" color={fg}>▶</T>
      <Row gap={3}>{[10, 18, 12, 22, 14, 20, 9, 16, 11, 19, 8, 13].map((h, i) => <View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: fg, opacity: 0.7 }} />)}</Row>
      <T v="caption" color={fg}>0:{String(m.seconds ?? 7).padStart(2, '0')}</T>
    </Row>
  ) : (
    <T color={fg}>{m.text}</T>
  );
  const style = { alignSelf: mine ? ('flex-end' as const) : ('flex-start' as const), maxWidth: '82%' as const, backgroundColor: mine ? c.primaryBg : c.card, borderRadius: radius.lg, paddingVertical: m.kind === 'photo' ? 6 : 10, paddingHorizontal: m.kind === 'photo' ? 6 : 14 };
  const label = `${mine ? 'You' : name}: ${m.text}${m.hearted ? ', hearted' : ''}`;
  const heart = m.hearted ? (
    <View style={{ position: 'absolute', right: -6, bottom: -10, width: 26, height: 26, borderRadius: 13, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: brand.blush, fontSize: 15, lineHeight: 18 }}>♥</Text>
    </View>
  ) : null;
  // Your own message shows the heart the other person gave it. Only theirs can be tapped.
  if (mine) return <View style={[style, { marginBottom: m.hearted ? 8 : 0 }]} accessibilityLabel={label}>{inner}{heart}</View>;
  return (
    <Pressable onPress={() => services.chat.heart(m.id)} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={copy.chat.heartHint} style={[style, { marginBottom: m.hearted ? 8 : 0 }]}>
      {inner}
      {heart}
    </Pressable>
  );
}
