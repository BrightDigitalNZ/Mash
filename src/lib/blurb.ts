// Templated "AI" blurb. The real app would call a model with the same inputs.

import type { DealBreakers, Tone, Vouch } from '@/types';

type Input = { firstName: string; vouches: Vouch[]; dealBreakers: DealBreakers; interests?: string[] };

function trimDot(s: string) {
  return s.trim().replace(/[.!]+$/, '');
}

export function draftBlurbs({ firstName, vouches, dealBreakers, interests }: Input): Record<Tone, string> {
  const lines = vouches.map((v) => trimDot(v.line));
  const names = vouches.map((v) => v.matchmakerFirstName);
  const first = lines[0] ?? 'Good company';
  const second = lines[1] ?? 'Easy to be around';
  const job = dealBreakers.job ? ` ${firstName} works in ${dealBreakers.job.toLowerCase()}.` : '';
  const likes = interests && interests.length ? ` Into ${interests.slice(0, 3).map((i) => i.toLowerCase()).join(', ')}.` : '';
  const wants = dealBreakers.lookingFor ? ` Looking for ${dealBreakers.lookingFor.toLowerCase()}.` : '';

  const warm = `${names[0] ?? 'A friend'} puts it simply: "${first}." ${names[1] ?? 'Another'} adds: "${second}."${job}${likes} The kind of person people are glad they met.${wants}`;
  const funny = `According to ${names[0] ?? 'a friend'}, ${firstName} is "${first.toLowerCase()}." ${names[1] ?? 'Someone else'} says "${second.toLowerCase()}," which sounds like a warning and is actually a compliment.${job}${likes}`;
  const straight = `${firstName}.${job} Friends say: ${first.toLowerCase()}; ${second.toLowerCase()}.${likes}${wants}`;

  return { warm: squeeze(warm), funny: squeeze(funny), straight: squeeze(straight) };
}

function squeeze(s: string) {
  return s.replace(/\s+/g, ' ').trim();
}
