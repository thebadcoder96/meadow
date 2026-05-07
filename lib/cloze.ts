export type ClozeSegment =
  | { kind: 'text'; text: string }
  | { kind: 'hidden'; text: string; hint: string | undefined; n: number }
  | { kind: 'reveal'; text: string; n: number };

const RE = /\{\{c(\d+)::([^}]+?)(?:::([^}]+?))?\}\}/g;

export function parseCloze(input: string, hideIndex: number): ClozeSegment[] {
  if (!input) return [];
  const out: ClozeSegment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  RE.lastIndex = 0;
  while ((m = RE.exec(input)) !== null) {
    if (m.index > last) out.push({ kind: 'text', text: input.slice(last, m.index) });
    const n = Number(m[1]);
    const inner = m[2]!;
    const hint = m[3];
    if (n === hideIndex) out.push({ kind: 'hidden', text: inner, hint, n });
    else out.push({ kind: 'reveal', text: inner, n });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ kind: 'text', text: input.slice(last) });
  return out;
}
