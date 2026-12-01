// Shows a legal document (privacy policy or terms) from its data file. The same files
// are turned into Markdown for a lawyer by scripts/gen-legal-docs.mjs.
import { LIVE } from '@/live/api';
import { View } from 'react-native';

import { APP_NAME, LAUNCH_MEMBERS, LEGAL, PRICE_LABEL, REGULAR_PRICE_LABEL } from '../../config';
import { Card, Screen, Stack, T, Wordmark, useTheme } from '@/components/ui';
import { spacing } from '@/theme';

type Block = { p?: string; list?: string[] };
export type LegalData = { title: string; status: string; demoNote?: string; updated: string; intro: string; sections: { heading: string; blocks: Block[] }[] };

const fill = (text: string) =>
  text
    .replaceAll('{app}', APP_NAME)
    .replaceAll('{price}', PRICE_LABEL)
    .replaceAll('{regular}', REGULAR_PRICE_LABEL)
    .replaceAll('{launch}', String(LAUNCH_MEMBERS))
    .replaceAll('{company}', LEGAL.company)
    .replaceAll('{address}', LEGAL.address)
    .replaceAll('{email}', LEGAL.email)
    .replaceAll('{officer}', LEGAL.privacyOfficer);

export function LegalDoc({ doc }: { doc: LegalData }) {
  const { c } = useTheme();
  return (
    <Screen back>
      <Stack gap={16}>
        <Wordmark size={28} />
        <T v="title">{doc.title}</T>
        <Card style={{ borderWidth: 1.5, borderColor: c.accent }}>
          <T v="captionStrong" color={c.accent}>{doc.status}{!LIVE && doc.demoNote ? ` ${doc.demoNote}` : ''}</T>
          <T v="caption" faint style={{ marginTop: 6 }}>Last updated {doc.updated}</T>
        </Card>
        <T muted>{fill(doc.intro)}</T>
        {doc.sections.map((s) => (
          <View key={s.heading} style={{ gap: 8, marginTop: spacing.sm }}>
            <T v="heading">{fill(s.heading)}</T>
            {s.blocks.map((b, i) =>
              b.p ? (
                <T key={i} muted>{fill(b.p)}</T>
              ) : (
                <View key={i} style={{ gap: 6 }}>
                  {(b.list ?? []).map((item) => (
                    <View key={item} style={{ flexDirection: 'row', gap: 10 }}>
                      <T muted>•</T>
                      <T muted style={{ flex: 1 }}>{fill(item)}</T>
                    </View>
                  ))}
                </View>
              ),
            )}
          </View>
        ))}
      </Stack>
    </Screen>
  );
}
