// I6. Chat. Scripted replies after a short delay. A "Plan a date" card.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, Text, TextInput, View } from 'react-native';

import { Avatar, BackChevron, Card, Row, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useMatch, useMessages, usePlans } from '@/services';
import { fonts, radius, spacing, TAP_TARGET } from '@/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Chat() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { match, intro, person } = useMatch(id);
  const messages = useMessages(id ?? '');
  const plans = usePlans();
  const plan = plans.find((p) => p.matchId === id);
  const [text, setText] = useState('');
  const list = useRef<ScrollViewInstance>(null);

  useEffect(() => { if (match) services.chat.open(match.id); }, [match]);
  useEffect(() => { list.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  if (!match || !intro || !person) return null;
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    services.chat.send(match.id, t);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Row gap={12} style={{ paddingHorizontal: spacing.lg, height: 56 }}>
        <BackChevron onPress={() => router.replace('/(tabs)/chats')} />
        <Avatar id={person.photos[0]} size={36} />
        <Stack gap={0}>
          <T v="bodyStrong">{person.firstName}</T>
          <T v="caption" muted>{copy.chat.via(intro.viaMatchmaker)}</T>
        </Stack>
      </Row>
      <ScrollView ref={list} style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.xl, gap: 10 }}>
        <Sim>{copy.chat.sim}</Sim>
        {messages.map((m) => (
          <View key={m.id} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '82%', backgroundColor: m.from === 'me' ? c.primaryBg : c.card, borderRadius: radius.lg, paddingVertical: 10, paddingHorizontal: 14 }} accessibilityLabel={`${m.from === 'me' ? 'You' : person.firstName}: ${m.text}`}>
            <T color={m.from === 'me' ? c.primaryText : c.text}>{m.text}</T>
          </View>
        ))}
        {messages.length >= 2 ? (
          <Card onPress={() => router.push(`/plan/${match.id}`)} accessibilityLabel={copy.chat.plan} style={{ marginTop: 6, borderWidth: 1, borderColor: c.accent }}>
            <T v="bodyStrong">📅  {plan ? `${plan.day}, ${plan.time} at ${plan.venue}` : copy.chat.plan}</T>
            <T v="caption" muted style={{ marginTop: 2 }}>{plan ? copy.plan.sent(person.firstName) : copy.chat.planSub}</T>
          </Card>
        ) : null}
      </ScrollView>
      <Row gap={8} style={{ paddingHorizontal: spacing.lg, paddingTop: 8, paddingBottom: Math.max(insets.bottom, spacing.md) }}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder={copy.chat.placeholder} placeholderTextColor={c.placeholder} accessibilityLabel={copy.chat.placeholder} returnKeyType="send" style={{ flex: 1, minHeight: 48, borderRadius: radius.pill, backgroundColor: c.field, color: c.text, paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 17, borderWidth: 1, borderColor: c.border }} />
        <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Send" style={({ pressed }) => [{ width: 48, height: TAP_TARGET + 4, borderRadius: 24, backgroundColor: c.primaryBg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 }]}>
          <Text style={{ color: c.primaryText, fontSize: 18 }}>➤</Text>
        </Pressable>
      </Row>
    </KeyboardAvoidingView>
  );
}
