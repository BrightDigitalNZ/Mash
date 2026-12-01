// The device share sheet. Native: React Native's Share. Web: the Web Share API on phones,
// clipboard on desktop. Nothing is sent anywhere by the prototype itself.

import { Platform, Share } from 'react-native';

export type ShareResult = 'shared' | 'copied' | 'dismissed' | 'unavailable';

export async function shareText(text: string, title = 'Nudge'): Promise<ShareResult> {
  if (Platform.OS !== 'web') {
    try {
      const r = await Share.share({ message: text, title });
      return r.action === Share.dismissedAction ? 'dismissed' : 'shared';
    } catch {
      return 'unavailable';
    }
  }
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  if (nav?.share) {
    try {
      await nav.share({ text, title });
      return 'shared';
    } catch {
      return 'dismissed';
    }
  }
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'unavailable';
    }
  }
  return 'unavailable';
}
