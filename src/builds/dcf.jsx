import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { dcf } from '../lib/fin.js';
import { num, n0, n1, n2, pct } from '../lib/util.js';

export const DEF = { id: 'dcf', level: 'c2', name: 'DCF valuation', blurb: 'Forecast cash flows, discount them, and see what a business is worth per share.' };
const D = { name: 'Sample Co', rev: '1000', g1: '15', g2: '13', g3: '11', g4: '9', g5: '7', ebit: '20', tax: '25', da: '4', capex: '5', nwc: '10', wacc: '10', tg: '3', netdebt: '300', shares: '100' };

export function project(s) {
  const f = (k) => num(s[k]);
  let rev = f('rev');
  let prev = rev;
  const rows = [];
  for (let y = 1; y <= 5; y++) {
    rev *= 1 + f('g' + y) / 100;
    const ebit = rev * (f('ebit') / 100);
    const nopat = ebit * (1 - f('tax') / 100);
    const da = rev * (f('da') / 100);
    const capex = rev * (f('capex') / 100);
    const dnwc = (rev - prev) * (f('nwc') / 100);
    rows.push({ y, rev, ebit, nopat, da, capex, dnwc, fcf: nopat + da - capex - dnwc });
    prev = rev;
  }
  return rows;
}

export default function Dcf({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const f = (k) => num(s[k]);
  const rows = project(s);
  const fcf = rows.map((r) => r.fcf);
  const run = (wacc, g) => dcf({ fcf, wacc: wacc / 100, g: g / 100, netDebt: f('netdebt'), shares: f('shares') });
  const r = run(f('wacc'), f('tg'));
  const F = (k, label, suffix) => <NumInput label={label} suffix={suffix} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const ws = [-2, -1, 0, 1, 2].map((d) => f('wacc') + d);
  const gs = [-1, -0.5, 0, 0.5, 1].map((d) => f('tg') + d);
  const summary = r.error ? [['Error', r.error]] : [['Enterprise value', n0(r.ev)], ['Equity value', n0(r.equity)], ['Value per share', n2(r.perShare)], ['Terminal value share', pct(r.tvShare, 0)]];
  const inputs = [['Company', s.name], ['Base revenue', s.rev], ['Growth y1–y5 %', [1, 2, 3, 4, 5].map((i) => s['g' + i]).join(', ')], ['EBIT margin %', s.ebit], ['Tax %', s.tax], ['D&A % rev', s.da], ['Capex % rev', s.capex], ['NWC % of Δrevenue', s.nwc], ['WACC %', s.wacc], ['Terminal growth %', s.tg], ['Net debt', s.netdebt], ['Shares', s.shares]];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`DCF: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Put in a real company\'s latest revenue, EBIT margin and net debt. Be ready to defend each growth rate.',
        'Look at "Terminal value share". If it is above 80%, your forecast leans on the far future: say so.',
        'Use the table to see what WACC and terminal growth do. Which moves value more?',
        'Compare your per-share value with the market price. Write down why they might differ.',
      ]}>
      <div class="grid g2">
        <Panel title="Operating assumptions">
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">
            {F('rev', 'Base-year revenue')}{F('ebit', 'EBIT margin', '%')}{F('tax', 'Tax rate', '%')}{F('da', 'D&A', '% of revenue')}{F('capex', 'Capex', '% of revenue')}{F('nwc', 'Working capital', '% of Δrevenue')}
          </div>
          <div class="grid" style="grid-template-columns:repeat(5,1fr);gap:8px">{[1, 2, 3, 4, 5].map((i) => F('g' + i, 'Growth y' + i, '%'))}</div>
        </Panel>
        <Panel title="Valuation assumptions">
          <div class="grid g2">{F('wacc', 'WACC', '%')}{F('tg', 'Terminal growth', '%')}{F('netdebt', 'Net debt')}{F('shares', 'Diluted shares')}</div>
          {r.error && <div class="notice warn" role="alert">{r.error}.</div>}
          {!r.error && r.tvShare > 0.8 && <div class="notice warn">Terminal value is {pct(r.tvShare, 0)} of the total. Treat the result with care.</div>}
        </Panel>
      </div>
      {!r.error && (
        <div class="grid g4 keep2">
          <Kpi label="Enterprise value" value={n0(r.ev)} />
          <Kpi label="Equity value" value={n0(r.equity)} />
          <Kpi label="Value per share" value={n2(r.perShare)} />
          <Kpi label="Terminal value share" value={pct(r.tvShare, 0)} />
        </div>
      )}
      <Panel title="Free cash flow forecast" flush>
        <div class="scroll-x">
          <table class="tbl">
            <thead><tr><th>Year</th>{rows.map((r) => <th>{r.y}</th>)}</tr></thead>
            <tbody>
              {[['Revenue', 'rev'], ['EBIT', 'ebit'], ['NOPAT', 'nopat'], ['+ D&A', 'da'], ['− Capex', 'capex'], ['− ΔNWC', 'dnwc']].map(([l, k]) => <tr><td>{l}</td>{rows.map((r) => <td>{n1(r[k])}</td>)}</tr>)}
              <tr class="total"><td>Free cash flow</td>{rows.map((r) => <td>{n1(r.fcf)}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Free cash flow" >
        <Chart labels={rows.map((r) => 'Y' + r.y)} datasets={[{ label: 'FCF', data: rows.map((r) => +r.fcf.toFixed(1)) }]} height={200} />
      </Panel>
      <Panel title="Sensitivity: value per share" flush>
        <div class="scroll-x">
          <table class="tbl">
            <thead><tr><th>WACC \ g</th>{gs.map((g) => <th>{g.toFixed(1)}%</th>)}</tr></thead>
            <tbody>
              {ws.map((w) => (
                <tr><td>{w.toFixed(1)}%</td>{gs.map((g) => { const v = run(w, g); return <td class={w === f('wacc') && g === f('tg') ? 'up' : ''}>{v.error ? '–' : n2(v.perShare)}</td>; })}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </BuildShell>
  );
}
