'use client';
import { useEffect, useState } from 'react';
import { encode } from '@/lib/bingo';
import type { Card } from '@/lib/cards';
import { loadGame } from '@/lib/store';
import Play from './Play';

/** A result link opened in the browser that marked it goes on being playable. Everyone else sees the result. */
export default function Mine({ card, ink, code, children }: { card: Card; ink: string; code: string; children: React.ReactNode }) {
  const [mine, setMine] = useState(false);
  useEffect(() => {
    const g = loadGame(card.slug);
    // The address, not `code`: Back can bring this page with the props it had before the last marks
    setMine(!!g && [`/r/${card.slug}/${encode(g.seed, g.mask)}`, `/c/${card.slug}`].includes(location.pathname));
  }, [card.slug, code]);
  return mine ? <Play card={card} ink={ink} /> : children;
}
