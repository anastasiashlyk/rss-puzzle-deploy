import type { Level } from './types';

const baseUrl = 'https://raw.githubusercontent.com/rolling-scopes-school/rss-puzzle-data/main/';

export async function loadLevel(level: number) {
  const res = await fetch(`${baseUrl}/data/wordCollectionLevel${level}.json`);
  return res.json() as Promise<Level>;
}
