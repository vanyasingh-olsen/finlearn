import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { saas } from '../lib/fin.js';
import { num, n0, n1, pct, x as mult } from '../lib/util.js';

export const DEF = { id: 'saas', level: 'v3', name: 'SaaS metrics dashboard', blurb: 'Project a subscription startup and read it the way a VC does.' };
const D = { name: 'Startup', mrr0: '100', newc: '8', arpa: '3', exp: '1', churn: '3', months: '24', spend: '200', gm: '75', other: '60', cash: '2500' };

export function calc(s) {
  const f = (k) => num(s[k]);
  return saas({ mrr0: f('mrr0'), newCustomers: f('newc'), arpa: f('arpa'), expansion: f('exp') / 100, churn: f('churn') / 100, months: Math.min(60, Math.max(1, Math.round(f('months')))), spend: f('spend'), gm: f('gm') / 100, otherCosts: f('other'), cash0: f('cash') });
}

export default function Saas({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const r = calc(s);
  const F = (k, label, suffix) => <NumInput label={label} suffix={suffix} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const summary = [['ARR', n0(r.arr)], ['Net revenue retention', pct(r.nrr, 0)], ['LTV / CAC', mult(r.ltvCac)], ['Runway (months)', Number.isFinite(r.runway) ? n0(r.runway) : 'cash positive']];
  const inputs = [['Company', s.name], ['Starting MRR', s.mrr0], ['New customers / month', s.newc], ['Revenue per customer / month', s.arpa], ['Expansion % / month', s.exp], ['Churn % / month', s.churn], ['Months', s.months], ['Sales and marketing / month', s.spend], ['Gross margin %', s.gm], ['Other costs / month', s.other], ['Cash', s.cash]];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`SaaS metrics: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Use a real startup\'s public numbers if you can, or keep the sample. Units are ₹ lakh or any one currency unit.',
        'Raise monthly churn from 2% to 5%. Watch net revenue retention, LTV/CAC and runway. Which breaks first?',
        'Double sales spend but keep customers the same. What happens to CAC payback and the burn multiple?',
        'Find a combination that passes the three tests: LTV/CAC above 3, payback under 18 months, runway over 12 months. Write it down.',
      ]}>
      <div class="grid g2">
        <Panel title="Customers and revenue">
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('mrr0', 'Starting MRR')}{F('newc', 'New customers', '/ month')}{F('arpa', 'Revenue per customer', '/ month')}{F('months', 'Months to project')}{F('exp', 'Expansion', '% / month')}{F('churn', 'Churn', '% / month')}</div>
        </Panel>
        <Panel title="Costs and cash">
          <div class="grid g2">{F('spend', 'Sales and marketing', '/ month')}{F('gm', 'Gross margin', '%')}{F('other', 'Other costs', '/ month')}{F('cash', 'Cash today')}</div>
        </Panel>
      </div>
      <div class="grid g4 keep2">
        <Kpi label="ARR at end" value={n0(r.arr)} />
        <Kpi label="Growth, last 12 months" value={pct(r.growth, 0)} />
        <Kpi label="Net revenue retention" value={pct(r.nrr, 0)} tone={r.nrr >= 1 ? 'up' : 'down'} />
        <Kpi label="CAC" value={n1(r.cac)} />
        <Kpi label="CAC payback (months)" value={n1(r.payback)} tone={r.payback <= 18 ? 'up' : 'down'} />
        <Kpi label="LTV / CAC" value={mult(r.ltvCac)} tone={r.ltvCac >= 3 ? 'up' : 'down'} />
        <Kpi label="Rule of 40" value={pct(r.ruleOf40, 0)} tone={r.ruleOf40 >= 0.4 ? 'up' : ''} />
        <Kpi label="Burn multiple" value={Number.isFinite(r.burnMultiple) ? mult(r.burnMultiple) : '–'} />
        <Kpi label="Runway (months)" value={Number.isFinite(r.runway) ? n0(r.runway) : 'cash positive'} tone={r.runway < 12 ? 'down' : ''} />
      </div>
      <Panel title="Monthly recurring revenue and cash">
        <Chart type="line" labels={r.rows.map((x) => 'M' + x.m)} datasets={[{ label: 'MRR', data: r.rows.map((x) => +x.mrr.toFixed(1)), tension: 0.2 }, { label: 'Cash', data: r.rows.map((x) => +x.cash.toFixed(1)), tension: 0.2, borderColor: '#6fb0e8', backgroundColor: '#6fb0e8' }]} height={240} />
      </Panel>
    </BuildShell>
  );
}
