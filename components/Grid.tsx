import type { Square } from '@/lib/bingo';

// The zero-width space lets a line break between a quote and a bracket
const cls = (s: Square) => `sq${s.on ? ' on' : ''}${s.line ? ' line' : ''}${s.free ? ' free' : ''}`;
// Long words need smaller type on a phone
const size = (t: string) => {
  const w = Math.max(...t.split(/[\s-]/).map((x) => x.length));
  return { '--k': w > 12 ? 0.72 : w > 10 ? 0.82 : t.length > 32 ? 0.86 : t.length > 24 ? 0.92 : 1 } as React.CSSProperties;
};

export default function Grid({ squares, onToggle }: { squares: Square[]; onToggle?: (i: number) => void }) {
  return (
    <div className="grid" role="group" aria-label="Cartela">
      {squares.map((s, i) =>
        onToggle && !s.free ? (
          <button key={i} className={cls(s)} style={size(s.text)} aria-pressed={s.on} onClick={() => onToggle(i)}><span>{s.text.replaceAll(' (', ' \u200b(')}</span></button>
        ) : (
          <div key={i} className={cls(s)} style={size(s.text)}><span>{s.text.replaceAll(' (', ' \u200b(')}</span></div>
        ))}
    </div>
  );
}
