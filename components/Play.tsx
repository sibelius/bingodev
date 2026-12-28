'use client';
import { signIn, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { bit, encode, linesLabel, play, randomSeed, shareText, verdict } from '@/lib/bingo';
import type { Card } from '@/lib/cards';
import { checkText } from '@/lib/post';
import { loadGame, saveGame, type Game } from '@/lib/store';
import Grid from './Grid';

type Props = { card: Card; ink: string; user: string | null; loginEnabled: boolean };

export default function Play({ card, ink, user, loginEnabled }: Props) {
  const [game, setGame] = useState<Game | null>(null);
  const [say, setSay] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [posted, setPosted] = useState('');
  const [canShare, setCanShare] = useState(false);
  const ready = useRef<{ img: string; file: File } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const postKey = useRef('');
  const latest = useRef<Game | null>(null); // two taps can land before React renders the first

  const r = game && play(card, game.seed, game.mask);
  const code = game ? encode(game.seed, game.mask) : '';
  const img = `/api/img/${card.slug}/${code}${user ? '?me=1' : ''}`;

  const update = (g: Game) => { latest.current = g; setGame(g); saveGame(card.slug, g); };

  const openPost = (g: Game) => {
    const p = play(card, g.seed, g.mask);
    setText(shareText(card, p.hits, p.lines));
    setError('');
    setPosted('');
    postKey.current = crypto.randomUUID();
    dialog.current?.showModal();
  };

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const saved = loadGame(card.slug);
    const asked = parseInt(q.get('s') ?? '', 36);
    const seed = asked > 0 && asked < 36 ** 3 ? asked : 0;
    const g = seed && saved?.seed !== seed ? { seed, mask: 0 } : saved ?? { seed: randomSeed(), mask: 0 };
    update(g);
    setCanShare(!!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
    if (q.get('postar') && user) openPost(g); // back from the X login
    if (location.search) history.replaceState(null, '', location.pathname);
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

  const intent = () => {
    if (!r) return;
    const q = new URLSearchParams({ text: shareText(card, r.hits, r.lines), url: `${location.origin}/r/${card.slug}/${code}` });
    window.open(`https://x.com/intent/post?${q}`, '_blank', 'noopener');
  };

  const shareFile = async () => {
    if (!r) return;
    setBusy(true);
    setError('');
    try {
      if (ready.current?.img !== img) {
        const res = await fetch(img);
        if (!res.ok) throw new Error(`image ${res.status}`);
        ready.current = { img, file: new File([await res.blob()], `bingo-${card.slug}.png`, { type: 'image/png' }) };
      }
      await navigator.share({ files: [ready.current.file], text: shareText(card, r.hits, r.lines) });
    } catch (e) {
      const name = (e as Error).name;
      // The browser only opens the share sheet shortly after a tap; the image is kept, so the next tap is instant
      if (name === 'NotAllowedError') setError('Imagem pronta, toque em Compartilhar de novo');
      else if (name !== 'AbortError') setError('Não deu pra compartilhar, use Baixar imagem');
    }
    setBusy(false);
  };

  const send = async () => {
    const bad = checkText(text);
    if (bad) return setError(bad);
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/post', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: card.slug, code, text, key: postKey.current }) });
      const j = await res.json();
      if (res.ok) setPosted(j.url); else setError(j.error);
    } catch { setError('Sem resposta, confira seu perfil antes de tentar de novo'); }
    setBusy(false);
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
          {canShare && <button className="btn main" disabled={busy || !game} onClick={shareFile}>{busy ? 'Gerando imagem…' : 'Compartilhar imagem'}</button>}
          <button className={canShare ? 'btn' : 'btn main'} disabled={!game} onClick={() => (user && game ? openPost(game) : intent())}>Postar no X</button>
          <a className="btn" href={game ? img : undefined} download={`bingo-${card.slug}.png`}>Baixar imagem</a>
          <button className="btn" disabled={!game} onClick={redeal}>Sortear outra</button>
        </div>
        {error && !dialog.current?.open && <p className="err" role="alert">{error}</p>}
        {loginEnabled && (user
          ? <p className="who">Você entrou como @{user} <button onClick={() => signOut()}>Sair</button></p>
          : <p className="who"><button onClick={() => signIn('twitter', { callbackUrl: `/c/${card.slug}?postar=1` })}>Entrar com X</button> pra postar já com a imagem e o seu @</p>)}
      </section>

      {r ? <Grid squares={r.squares} onToggle={toggle} /> : <div className="grid" aria-hidden>{Array.from({ length: 25 }, (_, i) => <div key={i} className="sq" />)}</div>}

      <dialog ref={dialog} className="post" aria-label="Postar no X" onClick={(e) => e.target === e.currentTarget && !busy && dialog.current?.close()}>
        {game && user && (
          <div className="post-in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="Sua cartela marcada" width={1080} height={1350} />
            <div className="post-form">
              {posted ? (
                <><h2>Postado</h2><a className="btn dark" href={posted} target="_blank" rel="noopener">Ver no X</a></>
              ) : (
                <>
                  <label htmlFor="t">Post de @{user}</label>
                  <textarea id="t" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
                  {error && <p className="err" role="alert">{error}</p>}
                  <button className="btn dark" disabled={busy} onClick={send}>{busy ? 'Postando…' : 'Postar agora'}</button>
                </>
              )}
              <button className="btn line" disabled={busy} onClick={() => dialog.current?.close()}>{posted ? 'Fechar' : 'Cancelar'}</button>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
