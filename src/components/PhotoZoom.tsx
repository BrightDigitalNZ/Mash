// A photo, full screen. Tap it to zoom in and drag to look around; tap again to zoom out.
// In the real app this is a pinch. People post photos where they are a dot on a pier.
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { T } from '@/components/ui';
import { imageSource } from '@/lib/image';
import { copy } from '@/lib/copy';
import { PHONE_WIDTH } from '@/theme';

export function PhotoZoom({ id, onClose }: { id: string | null; onClose: () => void }) {
  const win = useWindowDimensions();
  const [big, setBig] = useState(false);
  if (!id) return null;
  const w = Math.min(win.width, PHONE_WIDTH);
  const h = Math.max(240, win.height - 150);
  const k = big ? 2.4 : 1;
  const close = () => { setBig(false); onClose(); };
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, backgroundColor: '#000' }} accessibilityViewIsModal>
      <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 12 }}>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={copy.zoom.close} hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 22 }}>✕</Text>
        </Pressable>
      </View>
      <ScrollView style={{ flex: 1 }} maximumZoomScale={4} minimumZoomScale={1} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Pressable onPress={() => setBig(!big)} accessibilityRole="button" accessibilityLabel={big ? copy.zoom.out : copy.zoom.in}>
            <Image source={imageSource(id)} style={{ width: w * k, height: h * k }} contentFit="contain" />
          </Pressable>
        </ScrollView>
      </ScrollView>
      <T v="caption" center color="#bbb" style={{ paddingVertical: 10 }}>{big ? copy.zoom.hintOut : copy.zoom.hintIn}</T>
    </View>
  );
}
