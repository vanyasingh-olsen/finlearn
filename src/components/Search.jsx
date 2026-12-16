import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Search as Icon, X } from 'lucide-preact';
import { useContent } from '../lib/content.js';
import { useNews } from '../lib/news.js';
import { LEVELS } from '../content/curriculum.js';

const BUILDS = [
  ['ratios', 'Ratio dashboard'], ['dcf', 'DCF valuation'], ['comps', 'Comparable companies'], ['lbo', 'LBO model'], ['captable', 'Cap table and dilution'],
  ['merger', 'Merger model'], ['fund', 'Fund model'], ['saas', 'SaaS metrics dashboard'],
];

function score(hay, q) {
  const h = hay.toLowerCase();
  if (h === q) return 100;
  if (h.startsWith(q)) return 80;
  if (h.includes(' ' + q)) return 60;
  if (h.includes(q)) return 40;
  return 0;
}

export function SearchButton({ onOpen }) {
  return (
    <button class="ghost sm icon-btn" aria-label="Search (Ctrl+K)" onClick={onOpen}><Icon size={15} /></button>
  );
}

export function SearchPalette({ open, onClose }) {
  const c = useContent();
  const news = useNews();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef();

  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);

  const index = useMemo(() => [
    ...c.glossary.map((t) => ({ kind: 'Term', title: t.term, sub: t.def, to: `/glossary/${t.id}` })),
    ...LEVELS.flatMap((l) => l.lessons.map((x) => ({ kind: 'Lesson', title: x.title, sub: l.title, to: `/learn/${l.id}/lesson/${x.id}` }))),
    ...c.lessons.map((x) => ({ kind: 'Library', title: x.title, sub: x.cat, to: `/learn/lib/${x.id}` })),
    ...c.history.map((h) => ({ kind: 'History', title: `${h.title} (${h.year})`, sub: h.blurb, hay: [...h.timeline.map((x) => x.join(' ')), h.cause, h.broke, h.lesson].join(' '), to: `/history/${h.id}` })),
    ...BUILDS.map(([id, n]) => ({ kind: 'Build', title: n, sub: '', to: `/build/${id}` })),
    ...(news?.items || []).map((n) => ({ kind: 'News', title: n.title, sub: n.impact || n.summary || n.source, href: n.url })),
  ], [c, news]);

  const results = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (k.length < 2) return [];
    return index
      .map((r) => ({ r, s: Math.max(score(r.title, k), score(r.sub || '', k) / 4, score(r.hay || '', k) / 4) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 30)
      .map((x) => x.r);
  }, [q, index]);

  if (!open) return null;
  const go = (r) => {
    onClose();
    if (r.href) window.open(r.href, '_blank', 'noopener');
    else location.hash = r.to;
  };
  const key = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && results[sel]) go(results[sel]);
  };
  return (
    <div class="cmd" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label="Search">
      <div>
        <div class="row" style="padding:8px 12px;border-bottom:1px solid var(--line);flex-wrap:nowrap">
          <Icon size={16} aria-hidden="true" color="var(--muted)" />
          <input ref={input} style="border:0;background:none;min-height:36px" placeholder="Search terms, lessons, history, builds, news" value={q} onInput={(e) => { setQ(e.currentTarget.value); setSel(0); }} onKeyDown={key} aria-label="Search" />
          <button class="ghost sm icon-btn" aria-label="Close search" onClick={onClose}><X size={15} /></button>
        </div>
        <div class="list" role="listbox">
          {q.trim().length < 2 && <div class="empty">Type at least 2 letters. Try "DCF", "LBO", "Lehman", "repo rate".</div>}
          {q.trim().length >= 2 && !results.length && <div class="empty">Nothing found.</div>}
          {results.map((r, i) => (
            <button key={i} role="option" aria-selected={i === sel} class={'item' + (i === sel ? ' sel' : '')} onClick={() => go(r)} onMouseEnter={() => setSel(i)}>
              <span class="row sp-between" style="flex-wrap:nowrap"><b>{r.title}</b><span class="tag">{r.kind}</span></span>
              {r.sub && <span class="muted" style="display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{r.sub}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
