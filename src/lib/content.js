import { useEffect, useState } from 'preact/hooks';
import { GLOSSARY } from '../content/glossary.js';
import { HISTORY } from '../content/history.js';

// Curated content ships in the bundle. AI-drafted content is fetched from content/*.json
// (written daily by the workflow) and merged in. Curated always wins on a clash.
let data = build([], [], []);
let started = false;
const subs = new Set();

function build(gen, hist, les) {
  const have = new Set(GLOSSARY.flatMap((t) => [t.id, t.term.toLowerCase()]));
  const extra = gen.filter((t) => !have.has(t.id) && !have.has(t.term.toLowerCase()));
  const glossary = [...GLOSSARY, ...extra];
  const term = Object.fromEntries(glossary.map((t) => [t.id, t]));
  const hHave = new Set(HISTORY.map((h) => h.id));
  const history = [...HISTORY, ...hist.filter((h) => !hHave.has(h.id))];
  return { glossary, term, history, hist: Object.fromEntries(history.map((h) => [h.id, h])), lessons: les, lesson: Object.fromEntries(les.map((l) => [l.id, l])), generated: extra.length + (hist.length) + les.length };
}

const get = (f) => fetch(`content/${f}.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : { items: [] })).catch(() => ({ items: [] }));

function start() {
  if (started) return;
  started = true;
  Promise.all([get('glossary'), get('history'), get('lessons')]).then(([g, h, l]) => {
    data = build(g.items || [], h.items || [], l.items || []);
    subs.forEach((f) => f(data));
  });
}

export const getContent = () => data;
export function useContent() {
  const [d, set] = useState(data);
  useEffect(() => {
    subs.add(set);
    start();
    set(data);
    return () => subs.delete(set);
  }, []);
  return d;
}
