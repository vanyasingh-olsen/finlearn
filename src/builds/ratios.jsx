import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { num, n0, pct, x as mult } from '../lib/util.js';

export const DEF = { id: 'ratios', level: 'c1', name: 'Ratio dashboard', blurb: 'Enter a company\'s statements and read it through its ratios.' };
const D = { name: 'Sample Co (illustrative)', rev: '5000', cogs: '3000', opex: '1000', da: '200', int: '100', tax: '25', cash: '400', rec: '700', inv: '600', oca: '100', fa: '2500', pay: '500', sdebt: '300', ldebt: '1200', ocl: '0' };

export function compute(s) {
  const f = (k) => num(s[k]);
  const gp = f('rev') - f('cogs');
  const ebitda = gp - f('opex');
  const ebit = ebitda - f('da');
  const pbt = ebit - f('int');
  const ni = pbt - Math.max(pbt, 0) * (f('tax') / 100);
  const ca = f('cash') + f('rec') + f('inv') + f('oca');
  const assets = ca + f('fa');
  const cl = f('pay') + f('sdebt') + f('ocl');
  const debt = f('sdebt') + f('ldebt');
  const equity = assets - cl - f('ldebt');
  const nopat = ebit * (1 - f('tax') / 100);
  return {
    gp, ebitda, ebit, ni, assets, equity, debt, ca, cl,
    gm: gp / f('rev'), em: ebitda / f('rev'), nm: ni / f('rev'),
    roe: ni / equity, roic: nopat / (debt + equity),
    cur: ca / cl, nd: (debt - f('cash')) / ebitda, cov: ebit / f('int'),
    dso: (f('rec') / f('rev')) * 365, dio: (f('inv') / f('cogs')) * 365, dpo: (f('pay') / f('cogs')) * 365,
  };
}

export default function Ratios({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const r = compute(s);
  const F = (k, label) => <NumInput label={label} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const summary = [['EBITDA margin', pct(r.em)], ['Net margin', pct(r.nm)], ['ROE', pct(r.roe)], ['Net debt / EBITDA', mult(r.nd)]];
  const inputs = [['Company', s.name], ['Revenue', s.rev], ['COGS', s.cogs], ['Operating costs', s.opex], ['D&A', s.da], ['Interest', s.int], ['Tax %', s.tax], ['Cash', s.cash], ['Receivables', s.rec], ['Inventory', s.inv], ['Fixed assets', s.fa], ['Payables', s.pay], ['Short debt', s.sdebt], ['Long debt', s.ldebt]];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`Ratio dashboard: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Replace the sample with a real listed company: take one year from its annual report (use ₹ crore or any one unit).',
        'Check that your balance sheet balances: equity is calculated as assets − liabilities.',
        'Which ratio looks weakest? Compare it to a peer in the same industry.',
        'Raise the revenue by 10% and watch which ratios move. Write what you notice.',
      ]}>
      <div class="grid g2">
        <Panel title="Income statement">
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('rev', 'Revenue')}{F('cogs', 'COGS')}{F('opex', 'Operating costs (excl. D&A)')}{F('da', 'D&A')}{F('int', 'Interest')}{F('tax', 'Tax rate %')}</div>
        </Panel>
        <Panel title="Balance sheet">
          <div class="grid g2">{F('cash', 'Cash')}{F('rec', 'Receivables')}{F('inv', 'Inventory')}{F('oca', 'Other current assets')}{F('fa', 'Fixed assets')}{F('pay', 'Payables')}{F('sdebt', 'Short-term debt')}{F('ldebt', 'Long-term debt')}</div>
          <p class="muted" style="font-size:12px;margin:6px 0 0">Total assets {n0(r.assets)} · Equity (balancing) <b class={r.equity < 0 ? 'down' : ''}>{n0(r.equity)}</b></p>
        </Panel>
      </div>
      <div class="grid g4 keep2">
        <Kpi label="Gross margin" value={pct(r.gm)} />
        <Kpi label="EBITDA margin" value={pct(r.em)} />
        <Kpi label="Net margin" value={pct(r.nm)} />
        <Kpi label="ROE" value={pct(r.roe)} />
        <Kpi label="ROIC" value={pct(r.roic)} />
        <Kpi label="Current ratio" value={mult(r.cur).replace('x', '')} />
        <Kpi label="Net debt / EBITDA" value={mult(r.nd)} tone={r.nd > 4 ? 'down' : ''} />
        <Kpi label="Interest cover" value={mult(r.cov)} tone={r.cov < 2 ? 'down' : ''} />
        <Kpi label="Receivable days" value={n0(r.dso)} />
        <Kpi label="Inventory days" value={n0(r.dio)} />
        <Kpi label="Payable days" value={n0(r.dpo)} />
        <Kpi label="Cash cycle (days)" value={n0(r.dso + r.dio - r.dpo)} />
      </div>
      <Panel title="From revenue to net income">
        <Chart labels={['Revenue', 'Gross profit', 'EBITDA', 'EBIT', 'Net income']} datasets={[{ label: 'Amount', data: [num(s.rev), r.gp, r.ebitda, r.ebit, r.ni].map((v) => Math.round(v)) }]} />
      </Panel>
    </BuildShell>
  );
}
