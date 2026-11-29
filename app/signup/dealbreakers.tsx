// S3a. Deal-breakers. Six optional one-tap chips. Skip is always available.
import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Chip, Row, Screen, Stack, T } from '@/components/ui';
import { copy } from '@/lib/copy';
import { services, useDraft } from '@/services';
import type { DealBreakers } from '@/types';

type Key = keyof DealBreakers;
const GROUPS: { key: Key; label: string; options: string[] }[] = [
  { key: 'heightCm', label: 'Height', options: ['Under 165', '165 to 175', '175 to 185', 'Over 185'] },
  { key: 'lookingFor', label: 'What you are looking for', options: ['Something serious', 'Open to seeing', 'Not sure yet'] },
  { key: 'hasChildren', label: 'Children', options: ['No', 'Yes, at home', 'Yes, grown up'] },
  { key: 'smokes', label: 'Smoking', options: ['No', 'Sometimes', 'Yes'] },
  { key: 'drinks', label: 'Drinking', options: ['No', 'Rarely', 'Sometimes', 'Often'] },
  { key: 'job', label: 'Job', options: ['Health', 'Trades', 'Tech', 'Education', 'Creative', 'Business', 'Other'] },
];

function toHeight(label: string) {
  return label === 'Under 165' ? 160 : label === '165 to 175' ? 170 : label === '175 to 185' ? 180 : 190;
}
function fromHeight(cm?: number) {
  if (!cm) return undefined;
  return cm < 165 ? 'Under 165' : cm < 175 ? '165 to 175' : cm < 185 ? '175 to 185' : 'Over 185';
}

export default function DealBreakersScreen() {
  const draft = useDraft();
  const [d, setD] = useState<DealBreakers>(draft.dealBreakers);
  const answered = Object.values(d).filter(Boolean).length;

  const set = (key: Key, value: string) => {
    const current = key === 'heightCm' ? fromHeight(d.heightCm) : d[key];
    const next = { ...d } as Record<string, unknown>;
    if (current === value) delete next[key];
    else next[key] = key === 'heightCm' ? toHeight(value) : value;
    setD(next as DealBreakers);
  };
  const go = (save: boolean) => {
    services.profile.setDealBreakers(save ? d : {});
    router.push('/signup/more');
  };

  return (
    <Screen
      back
      step="Optional"
      footer={
        <>
          <Button label={copy.dealBreakers.cta} onPress={() => go(true)} disabled={answered === 0} />
          <Button label={copy.dealBreakers.skip} variant="ghost" onPress={() => go(false)} />
        </>
      }
    >
      <Stack gap={18}>
        <T v="title">{copy.dealBreakers.title}</T>
        <T muted>{copy.dealBreakers.body}</T>
        {GROUPS.map((g) => {
          const current = g.key === 'heightCm' ? fromHeight(d.heightCm) : d[g.key];
          return (
            <Stack key={g.key} gap={8}>
              <T v="captionStrong" muted>{g.label}</T>
              <Row wrap>{g.options.map((o) => <Chip key={o} label={o} selected={current === o} onPress={() => set(g.key, o)} />)}</Row>
            </Stack>
          );
        })}
      </Stack>
    </Screen>
  );
}
