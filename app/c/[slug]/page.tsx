import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Play from '@/components/Play';
import { currentUser, loginEnabled } from '@/lib/auth';
import { inkOn } from '@/lib/bingo';
import { cardBySlug } from '@/lib/cards';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = cardBySlug((await params).slug);
  if (!card) return {};
  const images = [{ url: `/api/img/${card.slug}/1-0?f=wide`, width: 1200, height: 630 }];
  return { title: card.title, description: card.sub, openGraph: { title: card.title, description: card.sub, images } };
}

export default async function CardPage({ params }: Props) {
  const card = cardBySlug((await params).slug);
  if (!card) notFound();
  return <Play card={card} ink={inkOn(card.color)} user={await currentUser()} loginEnabled={loginEnabled} />;
}
