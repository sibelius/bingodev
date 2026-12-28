import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="home">
      <header className="hero"><h1>Essa casa não existe</h1><p>O link veio quebrado ou a cartela saiu do jogo</p></header>
      <Link className="btn dark" href="/">Ver as cartelas</Link>
    </main>
  );
}
