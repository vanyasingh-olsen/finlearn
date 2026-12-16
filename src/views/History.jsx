import { useState } from 'preact/hooks';
import { PageHead, Back } from '../components.jsx';
import { useContent } from '../lib/content.js';

export function History({ path }) {
  const [kind, setKind] = useState('All');
  const { history: HISTORY, hist: HIST, term: TERM } = useContent();
  const KINDS = [...new Set(HISTORY.map((x) => x.kind))];
  const c = HIST[path[0]];
  if (c) {
    return (
      <div class="stack">
        <Back to="/history">History</Back>
        <PageHead title={c.title} sub={`${c.kind} · ${c.year}${c.ai ? ' · AI-drafted: check against a source' : ''}`} />
        <div class="grid g3">
          {c.facts.map(([l, v]) => (
            <div class="kpi"><div class="l">{l}</div><div class="v" style="font-size:1.05rem;font-family:var(--sans)">{v}</div></div>
          ))}
        </div>
        <div class="prose">
          <p style="font-size:1.05rem">{c.blurb}</p>
          <h2>Timeline</h2>
          <table>
            <tbody>{c.timeline.map(([d, t]) => <tr><td style="white-space:nowrap;vertical-align:top"><b>{d}</b></td><td style="text-align:left;font-family:var(--sans)">{t}</td></tr>)}</tbody>
          </table>
          <h2>What caused it</h2>
          <p>{c.cause}</p>
          <h2>What broke</h2>
          <p>{c.broke}</p>
          <h2>The lesson</h2>
          <blockquote>{c.lesson}</blockquote>
          {c.terms.filter((t) => TERM[t]).length > 0 && (
            <p>Terms to know: {c.terms.filter((t) => TERM[t]).map((t, i) => <span>{i ? ', ' : ''}<a class="term" href={`#/glossary/${t}`}>{TERM[t].term}</a></span>)}</p>
          )}
        </div>
      </div>
    );
  }
  const list = [...HISTORY].filter((h) => kind === 'All' || h.kind === kind).sort((a, b) => a.year - b.year);
  return (
    <div class="stack">
      <PageHead title="History" sub="Crashes, collapses and landmark deals, oldest first. Each ends with the lesson." />
      <div class="chips scroll" role="group" aria-label="Type">
        {['All', ...KINDS].map((k) => <button class="chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
      </div>
      <div class="panel rows">
        {list.map((h) => (
          <a class="item" href={`#/history/${h.id}`}>
            <div class="row sp-between">
              <span><b class="mono" style="margin-right:10px;color:var(--accent-text)">{h.year}</b><b>{h.title}</b></span>
              <span class="tag">{h.kind}</span>
            </div>
            <div class="news-impact">{h.blurb}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
