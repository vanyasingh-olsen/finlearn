import { useContent } from '../lib/content.js';

let cached = { n: -1, re: null, map: null };
function matcher(glossary) {
  if (cached.n === glossary.length) return cached;
  const terms = glossary
    .filter((t) => t.term.length >= 4 && !/[()]/.test(t.term))
    .sort((a, b) => b.term.length - a.term.length);
  const map = new Map(terms.map((t) => [t.term.toLowerCase(), t.id]));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = terms.length ? new RegExp(`\\b(${terms.map((t) => esc(t.term)).join('|')})\\b`, 'gi') : null;
  cached = { n: glossary.length, re, map };
  return cached;
}

/** Plain text in, text with glossary terms turned into links out. Each term links once. */
export function Linkify({ text }) {
  const { glossary } = useContent();
  const { re, map } = matcher(glossary);
  if (!re || !text) return text || null;
  const out = [];
  const seen = new Set();
  let last = 0;
  for (const m of text.matchAll(re)) {
    const id = map.get(m[0].toLowerCase());
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<a class="term" href={`#/glossary/${id}`}>{m[0]}</a>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}
