// A person's own photos in the live app: what they have uploaded, whether each has been
// checked yet, and a button to add one from the phone's photo library.
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Row, Stack, T, useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { imageSource } from '@/lib/image';
import { sayError } from '@/live/api';
import { useServerMe } from '@/services';
import { account } from '@/services/live';
import { radius } from '@/theme';

const MAX = 12;

// The picked photo as plain base64, whichever way this platform hands it over.
async function toBase64(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (asset.base64) return asset.base64;
  if (asset.uri.startsWith('data:')) return asset.uri.slice(asset.uri.indexOf(',') + 1);
  const blob = await (await fetch(asset.uri)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read failed'));
    reader.onload = () => resolve(String(reader.result).slice(String(reader.result).indexOf(',') + 1));
    reader.readAsDataURL(blob);
  });
}

export function PhotosLive() {
  const { c } = useTheme();
  const photos = useServerMe()?.photos ?? [];
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const add = async () => {
    setNote(null);
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, base64: true });
    const asset = picked.canceled ? null : picked.assets[0];
    if (!asset) return;
    setBusy(true);
    try {
      const type = asset.mimeType === 'image/png' ? 'image/png' : asset.mimeType === 'image/webp' ? 'image/webp' : 'image/jpeg';
      await account.uploadPhoto(type, await toBase64(asset));
    } catch (e) { setNote(sayError(e)); } finally { setBusy(false); }
  };

  return (
    <Stack gap={8}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="captionStrong" muted>{copy.profile.photos}</T>
        <T v="captionStrong" muted>{photos.length} of {MAX}</T>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {photos.map((p, n) => (
          <View key={p.id} style={{ width: '31%', aspectRatio: 0.8 }}>
            <Image source={imageSource(p.url)} style={{ width: '100%', height: '100%', borderRadius: radius.md, opacity: p.status === 'approved' ? 1 : 0.6 }} contentFit="cover" accessibilityLabel={`Your photo ${n + 1}`} />
            {p.status !== 'approved' ? (
              <View style={{ position: 'absolute', left: 6, top: 6, backgroundColor: c.overlay, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 8 }}>
                <T v="caption" style={{ fontSize: 11.5, lineHeight: 15 }}>{p.status === 'rejected' ? 'Not accepted' : copy.profile.photoWaiting}</T>
              </View>
            ) : null}
            <Pressable onPress={() => account.deletePhoto(p.id).catch(() => {})} accessibilityRole="button" accessibilityLabel={`${copy.profile.removePhoto} photo ${n + 1}`} hitSlop={6} style={{ position: 'absolute', right: 6, bottom: 6, width: 28, height: 28, borderRadius: 14, backgroundColor: c.overlay, alignItems: 'center', justifyContent: 'center' }}>
              <T v="captionStrong">✕</T>
            </Pressable>
          </View>
        ))}
      </View>
      {photos.length < MAX ? <Button label={copy.profile.addPhoto} variant="secondary" small loading={busy} onPress={add} /> : null}
      <T v="caption" faint>{copy.profile.photosNote}</T>
      {note ? <T v="caption" color={c.danger}>{note}</T> : null}
    </Stack>
  );
}
