// Get introduced. Ask friends, read what each wrote, and keep or hide it, all on one
// screen. Nothing shows on the profile until the single keeps it.
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { MIN_VOUCHES, PROTOTYPE_URL } from '../../config';
import { Avatar, Button, Card, Progress, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { MATCHMAKERS } from '@/data/demo';
import { copy } from '@/lib/copy';
import { shareText } from '@/lib/share';
import { services, useAsked, useVouches } from '@/services';

export default function GetIntroduced() {
  const { c } = useTheme();
  const asked = useAsked();
  const vouches = useVouches();
  const [toast, setToast] = useState<string | null>(null);
  const kept = vouches.filter((v) => v.status === 'approved');
  const enough = kept.length >= MIN_VOUCHES;

  const share = async () => {
    const link = PROTOTYPE_URL ? `${PROTOTYPE_URL}/introduce` : '(link to the prototype)';
    const r = await shareText(`${copy.friends.shareText} ${link}`);
    if (r === 'copied') setToast(copy.share.copied);
    if (r === 'unavailable') setToast(copy.share.unavailable);
  };

  return (
    <Screen back footer={<Button label={copy.friends.cta} disabled={!enough} onPress={() => router.push('/signup/blurb')} />}>
      <Stack gap={16}>
        <T v="title">{copy.friends.title}</T>
        <T muted>{copy.friends.body}</T>
        <Progress value={Math.min(1, kept.length / MIN_VOUCHES)} />
        {kept.length ? <T v="captionStrong" color={c.accent}>{copy.friends.introducedBy(kept.map((v) => v.matchmakerFirstName))}</T> : null}

        <Stack gap={10}>
          {MATCHMAKERS.map((m) => {
            const v = vouches.find((x) => x.matchmakerFirstName === m.firstName);
            const waiting = asked.includes(m.id) && !v;
            if (!v) {
              return (
                <Row key={m.id} style={{ justifyContent: 'space-between', minHeight: 52 }}>
                  <Row gap={12}>
                    <Avatar initial={m.firstName[0]} size={40} />
                    <T v="bodyMedium">{m.firstName}</T>
                  </Row>
                  {waiting ? (
                    <Row gap={8}><ActivityIndicator color={c.textMuted} /><T v="captionStrong" muted>{copy.friends.writing}</T></Row>
                  ) : (
                    <Button label={copy.friends.ask} small variant="secondary" onPress={() => services.vouch.ask(m.id)} accessibilityLabel={`Ask ${m.firstName}`} />
                  )}
                </Row>
              );
            }
            const isKept = v.status === 'approved';
            const isHidden = v.status === 'declined';
            return (
              <Card key={m.id} style={isKept ? { borderWidth: 1.5, borderColor: c.accent } : isHidden ? { opacity: 0.6 } : undefined}>
                <Row gap={12}>
                  <Avatar initial={m.firstName[0]} size={40} />
                  <View style={{ flex: 1 }}>
                    <T v="bodyStrong">{m.firstName}</T>
                    <T v="caption" muted>{v.howTheyKnow}</T>
                  </View>
                  {isKept ? <T v="captionStrong" color={c.success}>{copy.friends.kept} ✓</T> : isHidden ? <T v="captionStrong" muted>{copy.friends.hidden}</T> : null}
                </Row>
                <T v="quote" style={{ marginTop: 12 }}>“{v.line}”</T>
                <Row style={{ marginTop: 14 }}>
                  {!isKept ? <Button label={copy.friends.keep} small onPress={() => services.vouch.approve(v.id)} accessibilityLabel={`Keep what ${m.firstName} wrote`} /> : null}
                  {!isHidden ? <Button label={copy.friends.hide} small variant={isKept ? 'ghost' : 'secondary'} onPress={() => services.vouch.decline(v.id)} accessibilityLabel={`Hide what ${m.firstName} wrote`} /> : null}
                </Row>
              </Card>
            );
          })}
        </Stack>

        <Card onPress={share} accessibilityLabel={copy.friends.share}>
          <T v="bodyStrong">🔗  {copy.friends.share}</T>
          <T v="caption" muted style={{ marginTop: 4 }}>{PROTOTYPE_URL ? `${PROTOTYPE_URL.replace(/^https?:\/\//, '')}/introduce` : 'meetoncrux.com/i/you'}</T>
        </Card>
        {toast ? <T v="caption" color={c.accent}>{toast}</T> : null}
        <T v="caption" faint>{copy.friends.approveNote}</T>
        <Sim>{copy.friends.sim}</Sim>
      </Stack>
    </Screen>
  );
}
