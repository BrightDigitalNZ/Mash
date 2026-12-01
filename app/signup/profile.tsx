// Edit profile. Reached from the Me tab. Everything here is changeable later; the sign-up
// itself only asks for the essentials.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button, Chip, Field, Row, Screen, Sim, Stack, T, useTheme } from '@/components/ui';
import { YOUR_PHOTO_CHOICES, photo } from '@/data/photos';
import { copy } from '@/lib/copy';
import { LIVE } from '@/live/api';
import { PhotosLive } from '@/live/PhotosLive';
import { services, useDraft } from '@/services';
import { radius } from '@/theme';
import type { Gender, WantsToMeet } from '@/types';

const GENDERS: { v: Gender; l: string }[] = [{ v: 'woman', l: 'Woman' }, { v: 'man', l: 'Man' }, { v: 'non-binary', l: 'Non-binary' }];
const WANTS: { v: WantsToMeet; l: string }[] = [{ v: 'women', l: 'Women' }, { v: 'men', l: 'Men' }, { v: 'everyone', l: 'Everyone' }];
// Photos and short videos together.
const MAX_PHOTOS = 12;
const CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Auckland'];

export default function EditProfile() {
  const { c } = useTheme();
  const d = useDraft();
  const ok = d.firstName.trim().length > 0 && !!d.gender && !!d.wantsToMeet;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/me'));
  const togglePhoto = (k: string) => {
    const has = d.photos.includes(k);
    if (!has && d.photos.length >= MAX_PHOTOS) return;
    services.profile.updateDraft({ photos: has ? d.photos.filter((p) => p !== k) : [...d.photos, k] });
  };

  return (
    <Screen back footer={<Button label={copy.profile.cta} disabled={!ok} onPress={() => { services.profile.commitDraft(); back(); }} />}>
      <Stack gap={18}>
        <T v="title">{copy.profile.title}</T>
        <Field label={copy.profile.firstName} value={d.firstName} onChangeText={(t) => services.profile.updateDraft({ firstName: t })} autoCapitalize="words" autoCorrect={false} maxLength={20} />
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.profile.city}</T>
          <Row wrap>{CITIES.map((x) => <Chip key={x} label={x} selected={d.city === x} onPress={() => services.profile.updateDraft({ city: x })} />)}</Row>
        </Stack>
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.profile.gender}</T>
          <Row wrap>{GENDERS.map((g) => <Chip key={g.v} label={g.l} selected={d.gender === g.v} onPress={() => services.profile.updateDraft({ gender: g.v })} />)}</Row>
        </Stack>
        <Stack gap={8}>
          <T v="captionStrong" muted>{copy.profile.wants}</T>
          <Row wrap>{WANTS.map((w) => <Chip key={w.v} label={w.l} selected={d.wantsToMeet === w.v} onPress={() => services.profile.updateDraft({ wantsToMeet: w.v })} />)}</Row>
        </Stack>
        {LIVE ? <PhotosLive /> : (
        <Stack gap={8}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="captionStrong" muted>{copy.profile.photos}</T>
            <T v="captionStrong" muted>{d.photos.length} of {MAX_PHOTOS}</T>
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {YOUR_PHOTO_CHOICES.map((k) => {
              const idx = d.photos.indexOf(k);
              const sel = idx >= 0;
              return (
                <Pressable key={k} onPress={() => togglePhoto(k)} accessibilityRole="button" accessibilityLabel={`Photo ${k.replace('you-', '')}`} accessibilityState={{ selected: sel }} style={{ width: '31%', aspectRatio: 0.8 }}>
                  <Image source={photo(k)} style={{ width: '100%', height: '100%', borderRadius: radius.md, opacity: sel ? 1 : 0.75 }} contentFit="cover" />
                  {sel ? (
                    <View style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: 13, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                      <T v="captionStrong" color={c.accentText}>{idx + 1}</T>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          <Sim>{copy.profile.photosSim}</Sim>
        </Stack>
        )}
        <Stack gap={10}>
          <Button label={copy.profile.dealBreakers} variant="secondary" onPress={() => router.push('/signup/dealbreakers')} />
          <Button label={copy.profile.more} variant="secondary" onPress={() => router.push('/signup/more')} />
        </Stack>
      </Stack>
    </Screen>
  );
}
