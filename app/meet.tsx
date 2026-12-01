// The pick's side: someone a friend thinks they would be great with. The friend's message
// links here with the single's name and the line about them. The pick makes their own
// profile first (always free), then sees the single and says yes or no with buttons.
// Both people stay in control of how they are shown.
import { LIVE } from '@/live/api';
import { MeetLive } from '@/live/links';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BasicsFields, useBasicsReady } from '@/components/BasicsFields';
import { Button, Card, Photo, Pill, Screen, Sim, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { useLinkData } from '@/lib/linkData';
import { services, useYou } from '@/services';
import { radius } from '@/theme';

// Stand-in photos by gender. In the real app this is the single's own photo.
const DEMO_PHOTO: Record<string, string> = { man: 'dan-1', woman: 'ruby-1', 'non-binary': 'jordan-1' };

function MeetDemo() {
  const { c } = useTheme();
  const you = useYou();
  const ready = useBasicsReady();
  const p = useLinkData(useLocalSearchParams<{ name?: string; from?: string; g?: string; line?: string; by?: string; why?: string }>());
  const name = (p.name ?? 'Kane').slice(0, 20);
  const from = (p.from ?? 'Teresa').slice(0, 20);
  const g = p.g === 'woman' || p.g === 'man' || p.g === 'non-binary' ? p.g : undefined;
  const line = (p.line ?? 'Call him when you need great advice. He will also bring snacks.').slice(0, 150);
  const photoId = DEMO_PHOTO[g ?? 'man'];
  const [step, setStep] = useState<'teaser' | 'profile' | 'reveal' | 'yes' | 'no'>('teaser');

  // When the ask was passed on, the line was written by the single's own friend.
  const by = (p.by ?? '').trim().slice(0, 20) || from;
  const why = copy.m1.whys.find((w) => w.label === p.why)?.label;
  const lineCard = (
    <Card>
      <Pill label={copy.meet.lineLabel(by, name)} small />
      <T v="quote" style={{ marginTop: 10 }}>“{line}”</T>
      {why ? <T v="captionStrong" color={c.accent} style={{ marginTop: 10 }}>{copy.meet.why(from)}: {why.toLowerCase()}</T> : null}
    </Card>
  );

  if (step === 'yes' || step === 'no') {
    const yes = step === 'yes';
    return (
      <Screen
        footer={
          <>
            <Button label={yes ? copy.meet.explore : copy.meet.ask} onPress={() => router.replace(yes ? '/(tabs)/intros' : '/signup/friends')} />
            <Button label={yes ? copy.meet.ask : copy.meet.explore} variant="ghost" onPress={() => router.replace(yes ? '/signup/friends' : '/(tabs)/intros')} />
          </>
        }
      >
        <Stack gap={14}>
          <Wordmark size={32} />
          <T v="title">{yes ? copy.meet.yesTitle(name) : copy.meet.noTitle}</T>
          <T muted>{yes ? copy.meet.yesBody(g) : copy.meet.noBody(name)}</T>
        </Stack>
      </Screen>
    );
  }

  if (step === 'reveal') {
    return (
      <Screen
        back={() => setStep('teaser')}
        footer={
          <>
            <Button label={copy.meet.yes} onPress={() => setStep('yes')} />
            <Button label={copy.meet.no} variant="secondary" onPress={() => setStep('no')} />
          </>
        }
      >
        <Stack gap={14}>
          <T v="title">{copy.meet.reveal(name)}</T>
          <Photo id={photoId} label={name} style={{ aspectRatio: 1.05 }} />
          <Sim>{copy.meet.photoSim}</Sim>
          {lineCard}
        </Stack>
      </Screen>
    );
  }

  if (step === 'profile') {
    return (
      <Screen back={() => setStep('teaser')} footer={<Button label={copy.meet.profileCta(name)} disabled={!ready} onPress={() => { services.profile.commitDraft(); setStep('reveal'); }} />}>
        <Stack gap={18}>
          <T v="title">{copy.meet.profileTitle}</T>
          <T muted>{copy.meet.profileBody(name)}</T>
          <BasicsFields />
          <Sim>{copy.meet.profileSim}</Sim>
        </Stack>
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label={you ? copy.meet.profileCta(name) : copy.meet.cta} onPress={() => setStep(you ? 'reveal' : 'profile')} />}>
      <Stack gap={16}>
        <Wordmark size={32} />
        <T v="title">{copy.meet.title(from)}</T>
        {lineCard}
        <View style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
          <Photo id={photoId} radiusValue={0} style={{ aspectRatio: 1.5 }} blur />
          <View style={{ position: 'absolute', top: 12, left: 12 }}>
            <View style={{ backgroundColor: c.overlay, borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 14 }}>
              <T v="captionStrong">{copy.meet.locked(name)}</T>
            </View>
          </View>
        </View>
        <T muted>{copy.meet.teaser(name, g)}</T>
      </Stack>
    </Screen>
  );
}

// Real links in the live app, the made-up flow in the demo.
export default LIVE ? MeetLive : MeetDemo;
