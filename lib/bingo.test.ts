import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from './cards.ts';
import { bit, deal, decode, encode, FREE, play } from './bingo.ts';
import { checkText } from './post.ts';

test('30 cards, each with 32 different squares', () => {
  assert.equal(CARDS.length, 30);
  assert.equal(new Set(CARDS.map((c) => c.slug)).size, 30);
  for (const c of CARDS) assert.equal(new Set(c.pool).size, 32, c.slug);
});

test('a seed always deals the same 25 different squares', () => {
  for (const c of CARDS) {
    assert.deepEqual(deal(c, 77), deal(c, 77));
    assert.equal(new Set(deal(c, 77)).size, 25);
    assert.equal(deal(c, 77)[FREE], c.free);
  }
  assert.notDeepEqual(deal(CARDS[0], 1), deal(CARDS[0], 2));
});

test('codes round-trip and bad ones are refused', () => {
  for (const [s, m] of [[1, 0], [46655, 2 ** 24 - 1], [900, 12345]]) assert.deepEqual(decode(encode(s, m)), { seed: s, mask: m });
  for (const bad of ['', '0-0', 'abc', '01-0', '1-zzzzz', '1-0-0', '../x', '1-A']) assert.equal(decode(bad), null, bad);
});

test('lines go through the free centre', () => {
  const mask = [10, 11, 13, 14].reduce((m, i) => m | bit(i), 0);
  const r = play(CARDS[0], 5, mask);
  assert.equal(r.lines, 1);
  assert.equal(r.hits, 4);
  assert.equal(play(CARDS[0], 5, 0).lines, 0);
  assert.equal(play(CARDS[0], 5, 2 ** 24 - 1).lines, 12);
});

test('post text', () => {
  assert.equal(checkText('Marquei 9 de 24\n\nE você?'), null);
  for (const bad of ['', '  ', null, 'a'.repeat(281), 'veja https://x.y', 'veja bingo.vercel.app']) assert.ok(checkText(bad), String(bad));
});
