/** X bills a post with a link at many times the price of one without, so API posts carry none. */
export const hasLink = (t: string) => /https?:\/\/|www\.|\b[\w-]+\.(com|dev|app|br|io|ai|net|org|co|me|xyz)\b/i.test(t);

export function checkText(t: unknown): string | null {
  if (typeof t !== 'string' || !t.trim()) return 'Escreva alguma coisa no post';
  if ([...t].length > 280) return 'O post passou de 280 caracteres';
  if (hasLink(t)) return 'Tire o link do texto, a imagem já leva o endereço do site';
  return null;
}
