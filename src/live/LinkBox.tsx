// The exact message and link someone is about to share, on screen, with a Copy link button.
// The share sheet can be closed without sending, so the link is always here to copy too.
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { radius } from '@/theme';

export function LinkBox({ message, url, label }: { message: string; url: string; label?: string }) {
  const { c } = useTheme();
  const [copied, setCopied] = useState(false);
  const doCopy = async () => {
    try { await Clipboard.setStringAsync(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* nothing to show */ }
  };
  return (
    <View style={{ borderWidth: 1, borderColor: c.border, borderRadius: radius.md, padding: 14, gap: 10 }}>
      {label ? <T v="caption" faint>{label}</T> : null}
      <T v="caption" muted>{message}</T>
      <T v="caption" numberOfLines={1} style={{ color: c.text }}>{url}</T>
      <Pressable onPress={doCopy} accessibilityRole="button" accessibilityLabel={copy.links.copyLink} hitSlop={8} style={({ pressed }) => ({ alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}>
        <T v="caption" color={c.accent}>{copied ? copy.links.copied : copy.links.copyLink}</T>
      </Pressable>
    </View>
  );
}
