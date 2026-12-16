import { Plus, X } from 'lucide-preact';
import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild } from './shell.jsx';
import { median, mean, quantile } from '../lib/fin.js';
import { num, n0, n1, n2, x as mult } from '../lib/util.js';

export const DEF = { id: 'comps', level: 'c3', name: 'Comparable companies', blurb: 'Value a target from the multiples of its peers and show the range on a football field.' };
const D = {
  name: 'Target Co',
  ebitda: '120', rev: '800', ni: '60', netdebt: '200', shares: '50',
  peers: [
    { n: 'Peer A', ev: '1500', eq: '1200', rev: '1000', ebitda: '160', ni: '90' },
    { n: 'Peer B', ev: '900', eq: '700', rev: '700', ebitda: '95', ni: '45' },
    { n: 'Peer C', ev: '2400', eq: '2000', rev: '1600', ebitda: '240', ni: '130' },
    { n: 'Peer D', ev: '600', eq: '480', rev: '520', ebitda: '70', ni: '34' },
    { n: 'Peer E', ev: '1100', eq: '860', rev: '860', ebitda: '125', ni: '58' },
  ],
};

const valid = (a) => a.filter((v) => Number.isFinite(v) && v > 0);

export function stats(peers) {
  const col = (fn) => valid(peers.map(fn));
  const evE = col((p) => num(p.ev) / num(p.ebitda));
  const evR = col((p) => num(p.ev) / num(p.rev));
  const pe = col((p) => num(p.eq) / num(p.ni));
  const st = (a) => ({ med: median(a), mean: mean(a), lo: quantile(a, 0.25), hi: quantile(a, 0.75) });
  return { evE: st(evE), evR: st(evR), pe: st(pe) };
}

export default function Comps({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const st = stats(s.peers);
  const setPeer = (i, k, v) => patch({ peers: s.peers.map((p, j) => (j === i ? { ...p, [k]: v } : p)) });
  const f = (k) => num(s[k]);

  // implied equity value ranges (25th to 75th percentile) from each method
  const toEq = (ev) => ev - f('netdebt');
  const bars = [
    { l: 'EV / EBITDA', lo: toEq(st.evE.lo * f('ebitda')), hi: toEq(st.evE.hi * f('ebitda')), mid: toEq(st.evE.med * f('ebitda')) },
    { l: 'EV / Revenue', lo: toEq(st.evR.lo * f('rev')), hi: toEq(st.evR.hi * f('rev')), mid: toEq(st.evR.med * f('rev')) },
    { l: 'P / E', lo: st.pe.lo * f('ni'), hi: st.pe.hi * f('ni'), mid: st.pe.med * f('ni') },
  ].filter((b) => Number.isFinite(b.lo) && Number.isFinite(b.hi));
  const hiAll = Math.max(...bars.map((b) => b.hi), 1);
  const loAll = Math.min(...bars.map((b) => b.lo), hiAll);
  const pad = (hiAll - loAll || hiAll) * 0.15;
  const max = hiAll + pad;
  const min = Math.max(loAll - pad, 0);
  const pos = (v) => ((v - min) / (max - min || 1)) * 100;
  const summary = [['EV/EBITDA median', mult(st.evE.med)], ['Implied equity (EV/EBITDA)', n0(bars[0]?.mid)], ['Per share', n2(bars[0]?.mid / f('shares'))], ['Peers', String(s.peers.length)]];
  const inputs = [['Target', s.name], ['EBITDA', s.ebitda], ['Revenue', s.rev], ['Net income', s.ni], ['Net debt', s.netdebt], ['Shares', s.shares], ...s.peers.map((p) => [p.n, `EV ${p.ev}, Rev ${p.rev}, EBITDA ${p.ebitda}, NI ${p.ni}`])];
  const F = (k, label) => <NumInput label={label} value={s[k]} onChange={(v) => patch({ [k]: v })} />;

  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`Comps: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Replace the sample peers with 5 to 8 real listed companies in the same sector, from their latest filings or a free data site.',
        'Check which peer is an outlier. Would you drop it? Write why.',
        'Which multiple fits this target best (EBITDA, revenue or P/E)? Explain.',
        'Where do the bars overlap on the football field? That is your defensible range.',
      ]}>
      <div class="grid g2">
        <Panel title="Target">
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('ebitda', 'EBITDA')}{F('rev', 'Revenue')}{F('ni', 'Net income')}{F('netdebt', 'Net debt')}{F('shares', 'Diluted shares')}</div>
        </Panel>
        <Panel title="Peer multiples (median, 25th–75th)" flush>
          <table class="tbl">
            <thead><tr><th></th><th>25th</th><th>Median</th><th>Mean</th><th>75th</th></tr></thead>
            <tbody>
              {[['EV / EBITDA', st.evE], ['EV / Revenue', st.evR], ['P / E', st.pe]].map(([l, v]) => <tr><td>{l}</td><td>{n1(v.lo)}x</td><td><b>{n1(v.med)}x</b></td><td>{n1(v.mean)}x</td><td>{n1(v.hi)}x</td></tr>)}
            </tbody>
          </table>
        </Panel>
      </div>
      <Panel title="Peers" flush right={<button class="sm" onClick={() => patch({ peers: [...s.peers, { n: 'Peer', ev: '', eq: '', rev: '', ebitda: '', ni: '' }] })}><Plus size={13} /> Add peer</button>}>
        <div class="scroll-x">
          <table class="tbl">
            <thead><tr><th>Company</th><th>EV</th><th>Equity value</th><th>Revenue</th><th>EBITDA</th><th>Net income</th><th>EV/EBITDA</th><th>EV/Rev</th><th>P/E</th><th /></tr></thead>
            <tbody>
              {s.peers.map((p, i) => (
                <tr>
                  <td><input style="font-family:var(--sans);text-align:left;min-width:100px" aria-label="Name" value={p.n} onInput={(e) => setPeer(i, 'n', e.currentTarget.value)} /></td>
                  {['ev', 'eq', 'rev', 'ebitda', 'ni'].map((k) => <td><input type="number" inputMode="decimal" aria-label={k} value={p[k]} onInput={(e) => setPeer(i, k, e.currentTarget.value)} /></td>)}
                  <td>{mult(num(p.ev) / num(p.ebitda))}</td><td>{mult(num(p.ev) / num(p.rev))}</td><td>{mult(num(p.eq) / num(p.ni))}</td>
                  <td><button class="ghost sm icon-btn" aria-label={`Remove ${p.n}`} onClick={() => patch({ peers: s.peers.filter((_, j) => j !== i) })}><X size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Football field: implied equity value">
        {bars.map((b) => (
          <div style="margin:12px 0">
            <div class="row sp-between" style="font-size:12px"><span>{b.l}</span><span class="mono muted">{n0(b.lo)} – {n0(b.hi)} (median {n0(b.mid)})</span></div>
            <div style="position:relative;height:18px;background:var(--raised);border-radius:3px;margin-top:4px">
              <div style={`position:absolute;top:0;bottom:0;left:${pos(b.lo)}%;width:${Math.max(pos(b.hi) - pos(b.lo), 1)}%;background:var(--accent);border-radius:3px`} />
              <div style={`position:absolute;top:-3px;bottom:-3px;width:2px;left:${pos(b.mid)}%;background:var(--text)`} />
            </div>
          </div>
        ))}
        <div class="row sp-between muted mono" style="font-size:11px"><span>{n0(min)}</span><span>{n0(max)}</span></div>
      </Panel>
    </BuildShell>
  );
}
