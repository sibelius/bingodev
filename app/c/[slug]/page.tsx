import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import Play from '@/components/Play';
import { inkOn } from '@/lib/bingo';
import { CARDS, cardBySlug } from '@/lib/cards';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => CARDS.map(({ slug }) => ({ slug }));

export async function generateViewport({ params }: Props): Promise<Viewport> {
  return { themeColor: cardBySlug((await params).slug)?.color };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = cardBySlug((await params).slug);
  if (!card) return {};
  const images = [{ url: `/api/img/${card.slug}/1-0?f=wide`, width: 1200, height: 630 }];
  return { title: card.title, description: card.sub, openGraph: { title: card.title, description: card.sub, images } };
}

export default async function CardPage({ params }: Props) {
  const card = cardBySlug((await params).slug);
  if (!card) notFound();
  return <Play card={card} ink={inkOn(card.color)} />;
}
