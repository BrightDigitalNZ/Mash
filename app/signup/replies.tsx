// Your friends came through. Each friend's line, with Keep and Hide, and how many people
// they introduced. Nothing shows on the profile until the single keeps it.
import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { MIN_VOUCHES } from '../../config';
import { Avatar, Button, Card, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useIntros, useVouches, useYou } from '@/services';

export default function Replies() {
  const { c } = useTheme();
  const you = useYou();
  const vouches = useVouches();
  const intros = useIntros();
  const kept = vouches.filter((v) => v.status === 'approved');
  const enough = kept.length >= MIN_VOUCHES;

  // Each friend the single keeps brings intros with them.
  useEffect(() => {
    if (enough) services.intros.sync();
  }, [enough, kept.length]);

  const next = () => router.push(you?.blurb ? '/(tabs)/intros' : '/signup/blurb');

  return (
    <Screen back footer={<Button label={enough ? copy.replies.cta : copy.replies.needTwo} disabled={!enough} onPress={next} />}>
      <Stack gap={16}>
        <T v="title">{copy.replies.title}</T>
        <T muted>{copy.replies.body}</T>
        {vouches.map((v) => {
          const isKept = v.status === 'approved';
          const isHidden = v.status === 'declined';
          const n = intros.filter((i) => i.viaMatchmaker === v.matchmakerFirstName).length;
          return (
            <Card key={v.id} style={isKept ? { borderWidth: 1.5, borderColor: c.accent } : isHidden ? { opacity: 0.6 } : undefined}>
              <Row gap={12}>
                <Avatar initial={v.matchmakerFirstName[0]} size={40} />
                <View style={{ flex: 1 }}>
                  <T v="bodyStrong">{v.matchmakerFirstName}</T>
                  <T v="caption" muted>{v.howTheyKnow}</T>
                </View>
                {isKept ? <T v="captionStrong" color={c.success}>{copy.replies.kept} ✓</T> : isHidden ? <T v="captionStrong" muted>{copy.replies.hidden}</T> : null}
              </Row>
              <T v="label" color={c.accent} style={{ marginTop: 14 }}>{copy.replies.label(v.matchmakerFirstName).toUpperCase()}</T>
              <T v="quote" style={{ marginTop: 6 }}>“{v.line}”</T>
              {!isHidden ? <T v="captionStrong" color={c.accent} style={{ marginTop: 10 }}>{isKept && n > 0 ? copy.replies.intros(n) : copy.replies.introsPending}</T> : null}
              <Row style={{ marginTop: 14 }}>
                {!isKept ? <Button label={copy.replies.keep} small onPress={() => services.vouch.approve(v.id)} accessibilityLabel={`Keep what ${v.matchmakerFirstName} wrote`} /> : null}
                {!isHidden ? <Button label={copy.replies.hide} small variant={isKept ? 'ghost' : 'secondary'} onPress={() => services.vouch.decline(v.id)} accessibilityLabel={`Hide what ${v.matchmakerFirstName} wrote`} /> : null}
              </Row>
            </Card>
          );
        })}
        <Sim>{copy.replies.sim}</Sim>
      </Stack>
    </Screen>
  );
}
