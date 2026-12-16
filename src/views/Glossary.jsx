import { useMemo, useState } from 'preact/hooks';
import { PageHead, Back } from '../components.jsx';
import { GLOSSARY, TERM, CATS } from '../content/glossary.js';
import { useStore } from '../lib/store.js';

export function Glossary({ path }) {
  const s = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const open = path[0];

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return GLOSSARY.filter((t) => (cat === 'All' || t.cat === cat) && (!k || t.term.toLowerCase().includes(k) || t.def.toLowerCase().includes(k))).sort((a, b) => a.term.localeCompare(b.term));
  }, [q, cat]);

  if (open && TERM[open]) {
    const t = TERM[open];
    return (
      <div class="stack">
        <Back to="/glossary">Glossary</Back>
        <PageHead title={t.term} sub={t.cat} />
        <div class="prose">
          <p style="font-size:1.05rem">{t.def}</p>
          {t.ex && <blockquote><b>Example.</b> {t.ex}</blockquote>}
          {t.rel.length > 0 && (
            <p>
              Related:{' '}
              {t.rel.map((r, i) => (
                <span>{i ? ', ' : ''}<a class="term" href={`#/glossary/${r}`}>{TERM[r]?.term}</a></span>
              ))}
            </p>
          )}
          <p class="muted" style="font-size:13px">{s.cards[t.id] ? 'In your flashcards.' : 'Not yet in your flashcards: it is added when you review it.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div class="stack">
      <PageHead title="Glossary" sub={`${GLOSSARY.length} terms. Search by word or meaning.`} />
      <div class="row">
        <input style="max-width:380px" type="search" placeholder="Search terms" aria-label="Search glossary" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
      </div>
      <div class="chips scroll" role="group" aria-label="Category">
        {['All', ...CATS].map((c) => (
          <button class="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div class="panel rows">
        {list.map((t) => (
          <a class="item" href={`#/glossary/${t.id}`}>
            <div class="row sp-between">
              <b>{t.term}</b>
              <span class="tag">{t.cat}</span>
            </div>
            <div class="news-impact">{t.def.length > 140 ? t.def.slice(0, 137) + '…' : t.def}</div>
          </a>
        ))}
        {!list.length && <div class="empty">No terms match.</div>}
      </div>
    </div>
  );
}
