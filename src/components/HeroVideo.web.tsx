// The opening film on the welcome screen, web version: a plain <video> element.
// Browsers only autoplay video that is muted and inline, so it starts that way; the
// welcome screen offers a sound button. If a browser refuses to autoplay (for example
// iPhone Low Power Mode), the poster frame shows instead.

import { Asset } from 'expo-asset';
import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { brand } from '@/theme';

const SRC = Asset.fromModule(require('../../assets/video/intro.mp4')).uri;
const POSTER = Asset.fromModule(require('../../assets/photos/hero.jpg')).uri;

export function HeroVideo({ muted, playing }: { muted: boolean; playing: boolean; style?: ViewStyle }) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted || !playing;
    if (!playing) v.pause();
    else if (v.paused) v.play().catch(() => {});
  }, [muted, playing]);

  return (
    <video
      ref={ref}
      src={SRC}
      poster={POSTER}
      autoPlay
      loop
      muted={muted || !playing}
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', backgroundColor: brand.black }}
    />
  );
}
