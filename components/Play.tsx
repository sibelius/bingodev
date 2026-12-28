'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { bit, encode, linesLabel, play, randomSeed, shareText, verdict } from '@/lib/bingo';
import type { Card } from '@/lib/cards';
import { SITE_URL } from '@/lib/site';
import { loadGame, saveGame, type Game } from '@/lib/store';
import Grid from './Grid';

type Props = { card: Card; ink: string };

export default function Play({ card, ink }: Props) {
  const [game, setGame] = useState<Game | null>(null);
  const [say, setSay] = useState('');
  const latest = useRef<Game | null>(null); // two taps can land before React renders the first

  const r = game && play(card, game.seed, game.mask);
  const code = game ? encode(game.seed, game.mask) : '';
  const img = `/api/img/${card.slug}/${code}`;

  // X reads the link and shows the marked card from its og:image
  const post = r ? `https://x.com/intent/post?${new URLSearchParams({ text: shareText(card, r.hits, r.lines), url: `${SITE_URL}/r/${card.slug}/${code}` })}` : undefined;
  // Draws the card's image now, so it is cached by the time X asks for it
  const warm = () => { new Image().src = `${SITE_URL}${img}?f=wide`; };

  const update = (g: Game) => {
    latest.current = g;
    setGame(g);
    saveGame(card.slug, g);
    // The address is always the link to share: replaced, not pushed, so Back still leaves the card
    history.replaceState(null, '', g.mask ? `/r/${card.slug}/${encode(g.seed, g.mask)}` : `/c/${card.slug}`);
  };

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const saved = loadGame(card.slug);
    const asked = parseInt(q.get('s') ?? '', 36);
    const seed = asked > 0 && asked < 36 ** 3 ? asked : 0;
    const g = seed && saved?.seed !== seed ? { seed, mask: 0 } : saved ?? { seed: randomSeed(), mask: 0 };
    update(g);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (i: number) => {
    const was = latest.current;
    if (!was) return;
    const g = { ...was, mask: was.mask ^ bit(i) };
    const more = play(card, g.seed, g.mask).lines > play(card, was.seed, was.mask).lines;
    setSay(more ? 'BINGO!' : '');
    if (more) navigator.vibrate?.(60);
    update(g);
  };

  const redeal = () => {
    if (game?.mask && !confirm('Trocar de cartela apaga suas marcações')) return;
    setSay('');
    update({ seed: randomSeed(), mask: 0 });
  };

  return (
    <main className="play" style={{ '--c': card.color, '--ink': ink } as React.CSSProperties}>
      <section className="info">
        <Link href="/" className="back">← Todas as cartelas</Link>
        <h1>{card.title}</h1>
        <p className="lead">{card.sub}</p>
        <p className="score"><b>{r?.hits ?? 0}<small>/24</small></b><span>{r?.hits ? `${verdict(r.hits)}, ${linesLabel(r.lines)}` : 'Toque nas casas que são a sua cara'}</span></p>
        <p className="say" role="status">{say}</p>
        <div className="actions">
          <a className="btn main" href={post} target="_blank" rel="noopener" onClick={warm}>Postar no X</a>
          <a className="btn" href={game ? img : undefined} download={`bingo-${card.slug}.png`}>Baixar imagem</a>
          <button className="btn" disabled={!game} onClick={redeal}>Sortear outra</button>
        </div>
      </section>

      {r ? <Grid squares={r.squares} onToggle={toggle} /> : <div className="grid" aria-hidden>{Array.from({ length: 25 }, (_, i) => <div key={i} className="sq" />)}</div>}
    </main>
  );
}
