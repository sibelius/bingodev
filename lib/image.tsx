import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { inkOn, linesLabel, play, verdict } from './bingo.ts';
import type { Card } from './cards.ts';
import { AUTHOR, SITE_HOST } from './site.ts';

const font = (w: number) => readFile(join(process.cwd(), `assets/fonts/barlow-condensed-latin-${w}-normal.woff`));
const fonts = Promise.all([font(600), font(800)]);

/** Largest size at which the text fits the square, estimated from Barlow Condensed's average glyph width. */
function fit(text: string, w: number, h: number, max: number, bold = true) {
  const words = text.split(' ');
  for (let size = max; size > 9; size--) {
    const chars = Math.floor(w / (size * (bold ? 0.5 : 0.46)));
    let lines = 1, len = 0;
    for (const word of words) {
      if (len && len + 1 + word.length > chars) { lines++; len = word.length; } else len += (len ? 1 : 0) + word.length;
    }
    if (words.every((x) => x.length <= chars) && lines * size * 1.08 <= h) return size;
  }
  return 9;
}

export async function cardImage(card: Card, seed: number, mask: number, opts: { wide?: boolean; headers?: Record<string, string> } = {}) {
  const [semi, extra] = await fonts;
  const { squares, hits, lines } = play(card, seed, mask);
  const ink = inkOn(card.color);
  const { wide } = opts;
  const cw = wide ? 128 : 200, ch = wide ? 114 : 192;
  const pad = wide ? 7 : 11;

  const grid = (
    <div style={{ display: 'flex', flexWrap: 'wrap', width: cw * 5 + 6, border: '3px solid #0b0b0c', background: '#0b0b0c' }}>
      {/* One span per word: line-breaking rules would glue pairs like `" (` together and overflow the square */}
      {squares.map((s, i) => (
        <div key={i} style={{ width: cw, height: ch, display: 'flex', padding: 1.5 }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', padding: pad, lineHeight: 1.08,
            fontWeight: s.on ? 800 : 600, fontSize: fit(s.text, cw - pad * 2 - 6, ch - pad * 2 - 6, wide ? 25 : 38, s.on),
            background: s.line ? '#ffd60a' : s.on ? card.color : '#ffffff', color: s.line ? '#0b0b0c' : s.on ? ink : '#0b0b0c',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%', justifyContent: 'center', columnGap: '0.22em' }}>
              {s.text.split(' ').map((w, k) => <span key={k}>{w}</span>)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const title = card.title;
  const body = wide ? (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', background: card.color, color: ink, fontFamily: 'Barlow', padding: '0 26px', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: 468, height: 576, justifyContent: 'space-between', paddingBottom: 84 }}>
        {/* X prints the page title over the bottom left corner, so that corner stays empty */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: fit(title, 460, 230, 84), fontWeight: 800, lineHeight: 0.95 }}>{title}</div>
          <div style={{ fontSize: 30, fontWeight: 600, marginTop: 12 }}>{`por ${AUTHOR}`}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 150, fontWeight: 800, lineHeight: 0.9 }}>{`${hits}/24`}</div>
          <div style={{ fontSize: 44, fontWeight: 600 }}>{`${verdict(hits)}, ${linesLabel(lines)}`}</div>
        </div>
      </div>
      {grid}
    </div>
  ) : (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', background: card.color, color: ink, fontFamily: 'Barlow', padding: '34px 0 30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: 1006 }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 690 }}>
          <div style={{ fontSize: fit(title, 680, 150, 84), fontWeight: 800, lineHeight: 0.95 }}>{title}</div>
          <div style={{ fontSize: 38, fontWeight: 600, marginTop: 8 }}>{card.sub}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <div style={{ fontSize: 130, fontWeight: 800, lineHeight: 0.9 }}>{`${hits}/24`}</div>
          <div style={{ fontSize: 36, fontWeight: 600 }}>{lines ? linesLabel(lines) : verdict(hits)}</div>
        </div>
      </div>
      {grid}
      <div style={{ display: 'flex', justifyContent: 'space-between', width: 1006, fontSize: 36, fontWeight: 600 }}>
        <div>{`Jogue em ${SITE_HOST}`}</div>
        <div>{AUTHOR}</div>
      </div>
    </div>
  );

  return new ImageResponse(body, {
    width: wide ? 1200 : 1080,
    height: wide ? 630 : 1350,
    fonts: [
      { name: 'Barlow', data: new Uint8Array(semi).buffer, weight: 600, style: 'normal' },
      { name: 'Barlow', data: new Uint8Array(extra).buffer, weight: 800, style: 'normal' },
    ],
    headers: opts.headers,
  });
}
