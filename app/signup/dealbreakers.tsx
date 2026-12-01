// Deal-breakers. About the other person, never about the tester. Each row takes as many
// answers as the tester is happy with, so "175 to 185" and "Over 185" can both be on. An
// empty row means "I don't mind". Reached from Edit profile. All optional.
import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Chip, Row, Screen, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';

const GROUPS: { key: string; label: string; options: string[] }[] = [
  { key: 'height', label: 'Their height (cm)', options: ['Under 165', '165 to 175', '175 to 185', 'Over 185'] },
  { key: 'lookingFor', label: 'They are looking for', options: ['Something serious', 'Open to seeing', 'Not sure yet'] },
  { key: 'children', label: 'They have children', options: ['No', 'Yes, at home', 'Yes, grown up'] },
  { key: 'smokes', label: 'They smoke', options: ['No', 'Sometimes', 'Yes'] },
  { key: 'drinks', label: 'They drink', options: ['No', 'Rarely', 'Sometimes', 'Often'] },
];

export default function DealBreakersScreen() {
  const draft = useDraft();
  const [d, setD] = useState<Record<string, string[]>>(draft.dealPrefs ?? {});

  const toggle = (key: string, value: string) => {
    const cur = d[key] ?? [];
    const next = cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value];
    setD({ ...d, [key]: next });
  };
  const go = (save: boolean) => {
    services.profile.setDealPrefs(save ? d : {});
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/me');
  };

  return (
    <Screen
      back
      step="Optional"
      footer={
        <>
          <Button label={copy.dealBreakers.cta} onPress={() => go(true)} />
          <Button label={copy.dealBreakers.skip} variant="ghost" onPress={() => go(false)} />
        </>
      }
    >
      <Stack gap={18}>
        <T v="title">{copy.dealBreakers.title}</T>
        <T muted>{copy.dealBreakers.body}</T>
        {GROUPS.map((g) => {
          const cur = d[g.key] ?? [];
          return (
            <Stack key={g.key} gap={8}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="captionStrong" muted>{g.label}</T>
                {cur.length === 0 ? <T v="caption" faint>{copy.dealBreakers.any}</T> : null}
              </Row>
              <Row wrap>{g.options.map((o) => <Chip key={o} label={o} selected={cur.includes(o)} onPress={() => toggle(g.key, o)} accessibilityLabel={`${g.label}: ${o}`} />)}</Row>
            </Stack>
          );
        })}
      </Stack>
    </Screen>
  );
}
