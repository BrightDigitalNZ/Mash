// End card. After I8, or after ten minutes of use.
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Linking } from 'react-native';

import { SURVEY_URL } from '../config';
import { Button, Screen, Stack, T, Tagline, Wordmark, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { markEndCardShown } from '@/services';

export default function End() {
  const { c } = useTheme();
  useEffect(() => { markEndCardShown(); }, []);
  const survey = () => { if (SURVEY_URL) Linking.openURL(SURVEY_URL).catch(() => {}); };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/intros'));
  return (
    <Screen
      footer={
        <>
          <Button label={copy.end.cta} onPress={survey} disabled={!SURVEY_URL} />
          <Button label={copy.end.later} variant="ghost" onPress={back} />
        </>
      }
    >
      <Stack gap={16} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Wordmark size={56} />
        <Tagline />
        <T v="title" center style={{ marginTop: 24 }}>{copy.end.title}</T>
        <T muted center>{copy.end.body}</T>
        {!SURVEY_URL ? <T v="caption" color={c.accent} center>{copy.end.noSurvey}</T> : null}
      </Stack>
    </Screen>
  );
}
