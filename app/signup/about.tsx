// The basics: first name, I'm a, I'd like to meet. Three quick inputs, one screen, plus
// a plain explanation of the two checks the real app makes here.
import { router } from 'expo-router';

import { Button, Card, Chip, Field, Row, Screen, Sim, Stack, T, Tick } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';
import type { Gender, WantsToMeet } from '@/types';

const GENDERS: { v: Gender; l: string }[] = [{ v: 'woman', l: 'Woman' }, { v: 'man', l: 'Man' }, { v: 'non-binary', l: 'Non-binary' }];
const WANTS: { v: WantsToMeet; l: string }[] = [{ v: 'women', l: 'Women' }, { v: 'men', l: 'Men' }, { v: 'everyone', l: 'Everyone' }];

export default function About() {
  const d = useDraft();
  const ok = d.firstName.trim().length > 0 && !!d.gender && !!d.wantsToMeet;
  const next = () => {
    services.profile.commitDraft();
    router.push('/signup/friends');
  };
  return (
    <Screen back footer={<Button label={copy.about.cta} disabled={!ok} onPress={next} />}>
      <Stack gap={20}>
        <T v="title">{copy.about.title}</T>
        <Field label={copy.about.firstName} value={d.firstName} onChangeText={(t) => services.profile.updateDraft({ firstName: t })} autoCapitalize="words" autoCorrect={false} maxLength={20} />
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.about.iAm}</T>
          <Row wrap>{GENDERS.map((g) => <Chip key={g.v} label={g.l} selected={d.gender === g.v} onPress={() => services.profile.updateDraft({ gender: g.v })} />)}</Row>
        </Stack>
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.about.wants}</T>
          <Row wrap>{WANTS.map((w) => <Chip key={w.v} label={w.l} selected={d.wantsToMeet === w.v} onPress={() => services.profile.updateDraft({ wantsToMeet: w.v })} />)}</Row>
        </Stack>
        <Card>
          <T v="bodyStrong">{copy.about.verifyTitle}</T>
          <Stack gap={8} style={{ marginTop: 10 }}>
            {copy.about.verify.map((v) => <Tick key={v}>{v}</Tick>)}
          </Stack>
          <Sim>{copy.about.verifySim}</Sim>
        </Card>
      </Stack>
    </Screen>
  );
}
