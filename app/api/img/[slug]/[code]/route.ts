import type { NextRequest } from 'next/server';
import { decode } from '@/lib/bingo';
import { cardBySlug } from '@/lib/cards';
import { cardImage } from '@/lib/image';

/** ?f=wide is the link preview */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const card = cardBySlug(slug), r = decode(code);
  if (!card || !r) return new Response('Not found', { status: 404 });
  return cardImage(card, r.seed, r.mask, {
    wide: req.nextUrl.searchParams.get('f') === 'wide',
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
  });
}
