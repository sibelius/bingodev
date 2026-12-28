import Gallery from '@/components/Gallery';
import { inkOn } from '@/lib/bingo';
import { CARDS } from '@/lib/cards';
import { REPO } from '@/lib/site';

export default function Home() {
  return (
    <main className="home">
      <header className="hero">
        <h1>Bingo Dev</h1>
        <p>Escolha uma cartela, marque o que já aconteceu com você e poste o estrago</p>
      </header>
      <Gallery cards={CARDS.map(({ slug, group, name, sub, color }) => ({ slug, group, name, sub, color, ink: inkOn(color) }))} />
      <footer className="foot"><span>Feito por <a href="https://x.com/sseraphini">@sseraphini</a></span><a href={REPO}>Código no GitHub</a></footer>
    </main>
  );
}
