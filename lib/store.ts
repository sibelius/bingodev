import { decode, encode } from './bingo';

export type Game = { seed: number; mask: number };
const key = (slug: string) => `bingo:${slug}`;

// Storage can be blocked (private mode); the game then just lasts as long as the page
export function loadGame(slug: string): Game | null {
  try { return decode(localStorage.getItem(key(slug)) ?? ''); } catch { return null; }
}
export function saveGame(slug: string, g: Game) {
  try { localStorage.setItem(key(slug), encode(g.seed, g.mask)); } catch {}
}
