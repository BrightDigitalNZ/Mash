// The opening film on the welcome screen. Native version (iOS and Android) using expo-video.
// The web version is HeroVideo.web.tsx. Plays muted on a loop; the welcome screen offers a
// sound button.

import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';

const SOURCE = require('../../assets/video/intro.mp4');

export function HeroVideo({ muted, playing, style }: { muted: boolean; playing: boolean; style?: ViewStyle }) {
  const player = useVideoPlayer(SOURCE, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  useEffect(() => {
    // expo-video players are controlled by setting their properties.
    // eslint-disable-next-line react-hooks/immutability
    player.muted = muted || !playing;
    if (playing) player.play();
    else player.pause();
  }, [muted, playing, player]);

  return <VideoView player={player} style={style} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} accessible={false} />;
}
