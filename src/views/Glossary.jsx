import { useMemo, useState } from 'preact/hooks';
import { PageHead, Back } from '../components.jsx';
import { useContent } from '../lib/content.js';
import { useStore, addCustomTerm, removeCustomTerm } from '../lib/store.js';

export function Glossary({ path }) {
  const s = useStore();
  const content = useContent();
  const custom = Object.values(s.custom || {});
  const GLOSSARY = useMemo(() => [...content.glossary, ...custom], [content.glossary, s.custom]);
  const TERM = useMemo(() => Object.fromEntries(GLOSSARY.map((t) => [t.id, t])), [GLOSSARY]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ term: '', def: '', ex: '' });
  const CATS = useMemo(() => [...new Set(GLOSSARY.map((t) => t.cat))].sort(), [GLOSSARY]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const open = path[0];

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return GLOSSARY.filter((t) => (cat === 'All' || t.cat === cat) && (!k || t.term.toLowerCase().includes(k) || t.def.toLowerCase().includes(k))).sort((a, b) => a.term.localeCompare(b.term));
  }, [q, cat, GLOSSARY]);

  if (open && TERM[open]) {
    const t = TERM[open];
    return (
      <div class="stack">
        <Back to="/glossary">Glossary</Back>
        <PageHead title={t.term} sub={t.cat + (t.ai ? ' · AI-drafted: check against a source' : '')} />
        <div class="prose">
          <p style="font-size:1.05rem">{t.def}</p>
          {t.ex && <blockquote><b>Example.</b> {t.ex}</blockquote>}
          {t.rel.filter((r) => TERM[r]).length > 0 && (
            <p>
              Related:{' '}
              {t.rel.filter((r) => TERM[r]).map((r, i) => (
                <span>{i ? ', ' : ''}<a class="term" href={`#/glossary/${r}`}>{TERM[r]?.term}</a></span>
              ))}
            </p>
          )}
          {t.mine && <p><button class="sm" onClick={() => { removeCustomTerm(t.id); location.hash = '/glossary'; }}>Delete my term</button></p>}
          <p class="muted" style="font-size:13px">{s.cards[t.id] ? 'In your flashcards.' : 'Not yet in your flashcards: it is added when you review it.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div class="stack">
      <PageHead title="Glossary" sub={`${GLOSSARY.length} terms. Search by word or meaning.`} />
      {adding && (
        <div class="panel"><div class="pb stack">
          <label class="field"><span>Term</span><input style="font-family:var(--sans)" value={draft.term} onInput={(e) => setDraft({ ...draft, term: e.currentTarget.value })} /></label>
          <label class="field"><span>Meaning in your own words</span><textarea value={draft.def} onInput={(e) => setDraft({ ...draft, def: e.currentTarget.value })} /></label>
          <label class="field"><span>Example (optional)</span><input style="font-family:var(--sans)" value={draft.ex} onInput={(e) => setDraft({ ...draft, ex: e.currentTarget.value })} /></label>
          <div class="row"><button class="primary" disabled={!draft.term.trim() || !draft.def.trim()} onClick={() => { addCustomTerm(draft); setDraft({ term: '', def: '', ex: '' }); setAdding(false); }}>Save term</button><button onClick={() => setAdding(false)}>Cancel</button></div>
        </div></div>
      )}
      <div class="row">
        <button class="sm" onClick={() => setAdding(!adding)}>+ Add my own term</button>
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
              <span class="row" style="gap:6px">{t.ai && <span class="tag">AI</span>}<span class="tag">{t.cat}</span></span>
            </div>
            <div class="news-impact">{t.def.length > 140 ? t.def.slice(0, 137) + '…' : t.def}</div>
          </a>
        ))}
        {!list.length && <div class="empty">No terms match.</div>}
      </div>
    </div>
  );
}
