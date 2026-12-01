// One place that turns a photo key into something an image can show: a bundled demo
// photo, or an address on the Nudge server.
import { photo } from '@/data/photos';
import { isRemotePhoto, photoUri } from '@/live/api';

export function imageSource(key: string | undefined) {
  if (isRemotePhoto(key)) return { uri: photoUri(key!) };
  return photo(key ?? 'hero');
}
