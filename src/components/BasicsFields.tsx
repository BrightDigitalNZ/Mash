// First name, I'm a, I'd like to meet. Used wherever someone makes their profile: the
// single's sign-up and a pick who has been put forward by a friend.
import { Chip, Field, Row, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';
import type { Gender, WantsToMeet } from '@/types';

export const GENDERS: { v: Gender; l: string }[] = [{ v: 'woman', l: 'Woman' }, { v: 'man', l: 'Man' }, { v: 'non-binary', l: 'Non-binary' }];
export const WANTS: { v: WantsToMeet; l: string }[] = [{ v: 'women', l: 'Women' }, { v: 'men', l: 'Men' }, { v: 'everyone', l: 'Everyone' }];

export function useBasicsReady() {
  const d = useDraft();
  return d.firstName.trim().length > 0 && !!d.gender && !!d.wantsToMeet;
}

export function BasicsFields() {
  const d = useDraft();
  return (
    <Stack gap={20}>
      <Field label={copy.about.firstName} value={d.firstName} onChangeText={(t) => services.profile.updateDraft({ firstName: t })} autoCapitalize="words" autoCorrect={false} autoComplete="given-name" maxLength={20} hint={copy.about.firstNameHint} />
      <Stack gap={8}>
        <T v="captionStrong" muted>{copy.about.iAm}</T>
        <Row wrap>{GENDERS.map((g) => <Chip key={g.v} label={g.l} selected={d.gender === g.v} onPress={() => services.profile.updateDraft({ gender: g.v })} />)}</Row>
      </Stack>
      <Stack gap={8}>
        <T v="captionStrong" muted>{copy.about.wants}</T>
        <Row wrap>{WANTS.map((w) => <Chip key={w.v} label={w.l} selected={d.wantsToMeet === w.v} onPress={() => services.profile.updateDraft({ wantsToMeet: w.v })} />)}</Row>
      </Stack>
    </Stack>
  );
}
