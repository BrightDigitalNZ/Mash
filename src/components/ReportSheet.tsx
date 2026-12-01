// Report or block someone. One sheet, reached from a chat or a profile. Blocking ends contact
// straight away. Reporting also sends the reason to the Nudge team. The friend who made the
// introduction is not told either way. Simulated: nothing is sent anywhere in the prototype.
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Chip, Overlay, Row, Sim, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { radius, spacing } from '@/theme';

type Props = { visible: boolean; name: string; via?: string; onCancel: () => void; onDone: (reason?: string) => void };

export function ReportSheet({ visible, name, via, onCancel, onDone }: Props) {
  const { c } = useTheme();
  const [reason, setReason] = useState<string | null>(null);
  const [done, setDone] = useState<'reported' | 'blocked' | null>(null);
  const finish = () => { const r = done === 'reported' ? reason ?? undefined : undefined; setDone(null); setReason(null); onDone(r); };

  return (
    <Overlay visible={visible} onDismiss={done ? undefined : onCancel}>
      <View style={{ backgroundColor: c.card, borderRadius: radius.xl, padding: spacing.lg, gap: 10 }} accessibilityViewIsModal>
        {done ? (
          <>
            <T v="heading">{done === 'reported' ? copy.report.reportedTitle : copy.report.blockedTitle}</T>
            <T muted>{done === 'reported' ? copy.report.reportedBody(name) : copy.report.blockedBody(name)}</T>
            {via ? <T v="caption" muted>{copy.report.friendNote(via)}</T> : null}
            <Button label={copy.report.done} onPress={finish} />
          </>
        ) : (
          <>
            <T v="heading">{copy.report.title(name)}</T>
            <T v="caption" muted>{copy.report.body}</T>
            <Row wrap>{copy.report.reasons.map((r) => <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(reason === r ? null : r)} />)}</Row>
            <Button label={copy.report.reportCta} disabled={!reason} onPress={() => setDone('reported')} />
            <Button label={copy.report.blockCta} variant="secondary" onPress={() => setDone('blocked')} />
            <Button label={copy.cancel} variant="ghost" small onPress={onCancel} />
            <Sim>{copy.report.sim}</Sim>
          </>
        )}
      </View>
    </Overlay>
  );
}
