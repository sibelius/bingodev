'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FREE, bit } from '@/lib/bingo';
import { GROUPS } from '@/lib/cards';
import { NEW_CARD } from '@/lib/site';
import { loadGame, type Game } from '@/lib/store';

type Tile = { slug: string; group: string; name: string; sub: string; color: string; ink: string };

export default function Gallery({ cards }: { cards: Tile[] }) {
  const [group, setGroup] = useState('');
  const [games, setGames] = useState<Record<string, Game | null>>({});
  useEffect(() => setGames(Object.fromEntries(cards.map((c) => [c.slug, loadGame(c.slug)]))), [cards]);

  return (
    <>
      <div className="groups" role="group" aria-label="Filtrar cartelas">
        {[['', 'Todas'] as const, ...GROUPS].map(([id, label]) => (
          <button key={id} aria-pressed={group === id} onClick={() => setGroup(id)}>{label}</button>
        ))}
      </div>
      <ul className="wall">
        {cards.filter((c) => !group || c.group === group).map((c) => {
          const mask = games[c.slug]?.mask ?? 0;
          const hits = mask.toString(2).replaceAll('0', '').length;
          return (
            <li key={c.slug}>
              <Link href={`/c/${c.slug}`} className="tile" style={{ background: c.color, color: c.ink }}>
                <strong>{c.name}</strong>
                <span className="sub">{hits ? `${hits} de 24 marcadas` : c.sub}</span>
                <span className="mini" aria-hidden>
                  {Array.from({ length: 25 }, (_, i) => <i key={i} className={i === FREE || mask & bit(i) ? 'on' : ''} />)}
                </span>
              </Link>
            </li>
          );
        })}
        <li>
          <a href={NEW_CARD} target="_blank" rel="noopener" className="tile new">
            <strong>Mande a sua cartela</strong>
            <span className="sub">Falta a do seu time? Escreva as casas no GitHub</span>
            <span className="plus" aria-hidden>+</span>
          </a>
        </li>
      </ul>
    </>
  );
}
