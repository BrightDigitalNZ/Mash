// The friends a single has asked, and what has happened to each request. Only what Nudge can
// know: a link was made, the friend opened it, the friend replied. Used on the Ask screen and
// on the Intros tab while there is nothing else to show.
import { View } from 'react-native';

import { T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { useAsks } from '@/services';
import { useStore } from '@/store';

export const askState = (s: string) => (s === 'replied' ? copy.asks.replied : s === 'opened' ? copy.asks.opened : s === 'expired' ? copy.asks.expired : s === 'cancelled' ? copy.asks.cancelled : copy.asks.sent);

export function RequestList({ right }: { right?: (id: string, state: string, name: string) => React.ReactNode }) {
  const { c } = useTheme();
  const asks = useAsks().filter((a) => a.kind === 'ask');
  const labels = useStore((s) => s.askLabels) ?? {};
  if (!asks.length) return null;
  const quiet = asks.length > 0 && asks.every((a) => a.state === 'sent' || a.state === 'opened') && asks.every((a) => Date.now() - Date.parse(a.createdAt) > 3 * 86_400_000);
  return (
    <View>
      <T v="caption" muted>{copy.asks.listTitle()}</T>
      {asks.map((a, n) => {
        const name = labels[a.id] || copy.asks.item(asks.length - n);
        return (
          <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, borderBottomWidth: 1, borderBottomColor: c.border }}>
            <T>{name}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <T v="caption" muted>{askState(a.state)}</T>
              {right ? right(a.id, a.state, name) : null}
            </View>
          </View>
        );
      })}
      {/* After a few quiet days: no blame, just another way forward. */}
      {quiet ? <T v="caption" muted style={{ marginTop: 12 }}>{copy.asks.quiet}</T> : null}
    </View>
  );
}
