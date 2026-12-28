import type { NextRequest } from 'next/server';
import { currentUser } from '@/lib/auth';
import { decode } from '@/lib/bingo';
import { cardBySlug } from '@/lib/cards';
import { cardImage } from '@/lib/image';

/** ?f=wide is the link preview; ?me=1 prints the signed-in handle, so it must never be cached for others */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const card = cardBySlug(slug), r = decode(code);
  if (!card || !r) return new Response('Not found', { status: 404 });
  const me = req.nextUrl.searchParams.get('me') === '1';
  return cardImage(card, r.seed, r.mask, {
    wide: req.nextUrl.searchParams.get('f') === 'wide',
    handle: me ? await currentUser() : null,
    headers: { 'Cache-Control': me ? 'private, no-store' : 'public, max-age=86400, s-maxage=604800' },
  });
}
