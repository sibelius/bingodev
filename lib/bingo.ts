import type { Card } from './cards.ts';

export const FREE = 12; // grid index of the centre square
const MAX_SEED = 36 ** 3;
const FULL = 2 ** 24;

export type Square = { text: string; on: boolean; line: boolean; free: boolean };

/** The same seed always deals the same card, so a shared link needs no database. */
export function deal(card: Card, seed: number): string[] {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const p = [...card.pool];
  for (let i = p.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const cells = p.slice(0, 24);
  cells.splice(FREE, 0, card.free);
  return cells;
}

export const randomSeed = () => 1 + Math.floor(Math.random() * (MAX_SEED - 1));

/** Bit of a grid index in the mask; the centre has none because it is always marked. */
export const bit = (i: number) => (i === FREE ? 0 : 1 << (i > FREE ? i - 1 : i));

const row = [0, 1, 2, 3, 4];
const LINES = [
  ...row.map((r) => row.map((c) => r * 5 + c)),
  ...row.map((c) => row.map((r) => r * 5 + c)),
  row.map((i) => i * 6),
  row.map((i) => 4 + i * 4),
];

export function play(card: Card, seed: number, mask: number) {
  const on = (i: number) => i === FREE || (mask & bit(i)) !== 0;
  const done = LINES.filter((l) => l.every(on));
  const inLine = new Set(done.flat());
  const squares: Square[] = deal(card, seed).map((text, i) => ({ text, on: on(i), line: inLine.has(i), free: i === FREE }));
  const hits = squares.filter((s) => s.on && !s.free).length;
  return { squares, hits, lines: done.length };
}

export const encode = (seed: number, mask: number) => `${seed.toString(36)}-${mask.toString(36)}`;

export function decode(code: string): { seed: number; mask: number } | null {
  if (!/^[0-9a-z]{1,3}-[0-9a-z]{1,5}$/.test(code)) return null;
  const [seed, mask] = code.split('-').map((s) => parseInt(s, 36));
  if (seed < 1 || mask >= FULL || encode(seed, mask) !== code) return null;
  return { seed, mask };
}

export const verdict = (hits: number) =>
  hits === 24 ? 'Cartela cheia' : hits >= 20 ? 'Você é a cartela' : hits >= 15 ? 'Pede ajuda' : hits >= 10 ? 'Já é rotina' : hits >= 5 ? 'Só uns sintomas' : 'Passou ileso';

export const linesLabel = (n: number) => (n === 0 ? 'nenhum bingo' : n === 1 ? '1 bingo' : `${n} bingos`);

export const shareText = (card: Card, hits: number, lines: number) =>
  `${card.title}\n\nMarquei ${hits} de 24${lines ? ` e fiz ${linesLabel(lines)}` : ''}\n\nE você?`;

/** Black or white, whichever reads better on the card's colour. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.053 ? '#ffffff' : '#0b0b0c';
}
