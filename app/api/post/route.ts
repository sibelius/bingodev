import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';
import { loginEnabled } from '@/lib/auth';
import { decode } from '@/lib/bingo';
import { cardBySlug } from '@/lib/cards';
import { cardImage } from '@/lib/image';
import { checkText } from '@/lib/post';

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Posts the result, image attached, as the signed-in person. Only ever called from the "Postar agora" button. */
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (!origin || URL.parse(origin)?.host !== req.headers.get('host')) return fail('Origem inválida', 403);
  const token = loginEnabled ? await getToken({ req }) : null;
  if (!token?.accessToken || (token.expiresAt ?? 0) * 1000 < Date.now()) return fail('Sua sessão no X acabou, entre de novo', 401);

  const body = await req.json().catch(() => null);
  const card = cardBySlug(String(body?.slug)), r = decode(String(body?.code));
  if (!card || !r) return fail('Cartela inválida', 400);
  const bad = checkText(body.text);
  if (bad) return fail(bad, 400);

  const auth = { Authorization: `Bearer ${token.accessToken}` };
  const explain = async (step: string, res: Response) => {
    console.error(`X ${step} failed`, res.status, (await res.text()).slice(0, 500));
    if (res.status === 401) return fail('Sua sessão no X acabou, entre de novo', 401);
    if (res.status === 429) return fail('O X pediu pra esperar um pouco, tente de novo em alguns minutos', 429);
    return fail('O X recusou o post, baixe a imagem e poste por lá', 502);
  };

  try {
    const png = await (await cardImage(card, r.seed, r.mask, { handle: token.username })).blob();
    const form = new FormData();
    form.set('media', png, 'bingo.png');
    form.set('media_category', 'tweet_image');
    const up = await fetch('https://api.x.com/2/media/upload', { method: 'POST', headers: auth, body: form });
    if (!up.ok) return explain('upload', up);
    const mediaId = (await up.json()).data.id;

    const key: Record<string, string> = typeof body.key === 'string' && /^[\w-]{8,64}$/.test(body.key) ? { 'Idempotency-Key': body.key } : {};
    const res = await fetch('https://api.x.com/2/tweets', {
      method: 'POST',
      headers: { ...auth, ...key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: body.text, media: { media_ids: [mediaId] } }),
    });
    if (!res.ok) return explain('post', res);
    return Response.json({ url: `https://x.com/${token.username ?? 'i'}/status/${(await res.json()).data.id}` });
  } catch (e) {
    console.error('Post failed', e);
    return fail('Não deu pra falar com o X, confira seu perfil antes de tentar de novo', 502);
  }
}
