import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Grid from '@/components/Grid';
import Mine from '@/components/Mine';
import { decode, inkOn, linesLabel, play, verdict } from '@/lib/bingo';
import { cardBySlug } from '@/lib/cards';

type Props = { params: Promise<{ slug: string; code: string }> };

async function result(params: Props['params']) {
  const { slug, code } = await params;
  const card = cardBySlug(slug), r = decode(code);
  return card && r ? { card, code, seed: r.seed, ...play(card, r.seed, r.mask) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await result(params);
  if (!r) return {};
  const title = `${r.hits} de 24 no ${r.card.title}`;
  const description = 'Marque a sua e compare';
  return { title, description, robots: { index: false }, openGraph: { title, description, images: [{ url: `/api/img/${r.card.slug}/${r.code}?f=wide`, width: 1200, height: 630 }] } };
}

export default async function ResultPage({ params }: Props) {
  const r = await result(params);
  if (!r) notFound();
  const { card } = r, ink = inkOn(card.color);
  return (
    <Mine card={card} ink={ink} code={r.code}>
    <main className="play" style={{ '--c': card.color, '--ink': ink } as React.CSSProperties}>
      <section className="info">
        <Link href="/" className="back">← Todas as cartelas</Link>
        <h1>{card.title}</h1>
        <p className="score"><b>{r.hits}<small>/24</small></b><span>{verdict(r.hits)}, {linesLabel(r.lines)}</span></p>
        <div className="actions">
          <Link className="btn main" href={`/c/${card.slug}?s=${r.seed.toString(36)}`}>Jogar esta mesma cartela</Link>
          <Link className="btn" href={`/c/${card.slug}`}>Quero outra</Link>
        </div>
      </section>
      <Grid squares={r.squares} />
    </main>
    </Mine>
  );
}
