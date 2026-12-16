import { Trash2, Printer, Pencil } from 'lucide-preact';
import { PageHead, Panel, Back } from '../components.jsx';
import { useStore, removePortfolio } from '../lib/store.js';

export function Portfolio({ path }) {
  const s = useStore();
  const item = s.portfolio.find((p) => p.id === path[0]);
  if (path[0] && item) {
    return (
      <div class="stack">
        <Back to="/portfolio">Portfolio</Back>
        <PageHead
          title={item.title}
          sub={new Date(item.updated).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
          right={
            <div class="row noprint">
              <a class="btn" href={`#/build/${item.build}/${item.id}`}><Pencil size={14} /> Edit</a>
              <button onClick={() => print()}><Printer size={14} /> Print or save PDF</button>
              <button class="ghost" aria-label="Delete" onClick={() => confirm('Delete this piece from your portfolio?') && (removePortfolio(item.id), (location.hash = '/portfolio'))}><Trash2 size={14} /></button>
            </div>
          }
        />
        <div class="grid g4 keep2">
          {item.summary.map(([l, v]) => <div class="kpi"><div class="l">{l}</div><div class="v">{v}</div></div>)}
        </div>
        <Panel title="Inputs" flush>
          <table class="tbl"><tbody>{item.inputs.map(([l, v]) => <tr><td>{l}</td><td>{v}</td></tr>)}</tbody></table>
        </Panel>
        {item.note && <Panel title="My notes"><p style="white-space:pre-wrap;margin:0">{item.note}</p></Panel>}
        <p class="muted" style="font-size:12px">Educational model built in FinLearn. Inputs are illustrative, not investment advice.</p>
      </div>
    );
  }
  return (
    <div class="stack">
      <PageHead title="Portfolio" sub="Every build you save lands here. Open one to print it or save it as a PDF to share." />
      {!s.portfolio.length ? (
        <div class="panel empty">Nothing yet. Finish a build and press Save to portfolio.</div>
      ) : (
        <div class="panel rows">
          {s.portfolio.map((p) => (
            <a class="item" href={`#/portfolio/${p.id}`}>
              <div class="row sp-between"><b>{p.title}</b><span class="tag">{p.build}</span></div>
              <div class="news-impact">{p.summary.slice(0, 3).map(([l, v]) => `${l} ${v}`).join(' · ')}</div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
