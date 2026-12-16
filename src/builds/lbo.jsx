import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { lbo } from '../lib/fin.js';
import { num, n0, n1, pct, x as mult } from '../lib/util.js';

export const DEF = { id: 'lbo', level: 'c4', name: 'LBO model', blurb: 'Buy a company with debt, repay it from cash flow, sell, and see the return.' };
const D = { name: 'Target Co', ebitda: '100', entry: '10', lev: '5', rate: '9', growth: '6', conv: '45', tax: '25', years: '5', exit: '10' };

export function run(s, over = {}) {
  const v = { ...s, ...over };
  const f = (k) => num(v[k]);
  return lbo({ ebitda: f('ebitda'), entryMult: f('entry'), leverage: f('lev'), rate: f('rate') / 100, growth: f('growth') / 100, fcfConv: f('conv') / 100, tax: f('tax') / 100, years: Math.max(1, Math.round(f('years'))), exitMult: f('exit') });
}

export default function Lbo({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const r = run(s);
  const f = (k) => num(s[k]);
  const F = (k, label, suffix) => <NumInput label={label} suffix={suffix} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const last = r.rows?.[r.rows.length - 1];
  const debt0 = f('ebitda') * f('lev');
  const attr = r.error ? null : {
    growth: (last.ebitda - f('ebitda')) * f('entry'),
    multiple: (f('exit') - f('entry')) * last.ebitda,
    delever: debt0 - last.debt + last.cash,
  };
  const exitGrid = [-2, -1, 0, 1, 2].map((d) => f('exit') + d);
  const growGrid = [-4, -2, 0, 2, 4].map((d) => f('growth') + d);
  const summary = r.error ? [['Error', r.error]] : [['Equity in', n0(r.equityIn)], ['Equity out', n0(r.equityOut)], ['MOIC', mult(r.moic)], ['IRR', pct(r.irr)]];
  const inputs = [['Company', s.name], ['Entry EBITDA', s.ebitda], ['Entry multiple', s.entry + 'x'], ['Debt / EBITDA', s.lev + 'x'], ['Interest rate %', s.rate], ['EBITDA growth %', s.growth], ['Cash conversion % of EBITDA', s.conv], ['Tax %', s.tax], ['Hold years', s.years], ['Exit multiple', s.exit + 'x']];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`LBO: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Choose a real mid-size company as the target. Use its EBITDA and a multiple close to its sector.',
        'Set exit multiple equal to entry first: a prudent assumption. How much of the return still comes from growth and debt paydown?',
        'Raise leverage to 6x. IRR rises. Now cut growth to 0%: what happens? That is the risk of leverage.',
        'Fill in the value-creation bridge in your findings: which of the three sources matters most here?',
      ]}>
      <div class="grid g2">
        <Panel title="Deal">
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('ebitda', 'Entry EBITDA')}{F('entry', 'Entry multiple', 'x')}{F('lev', 'Debt / EBITDA', 'x')}{F('rate', 'Interest rate', '%')}</div>
        </Panel>
        <Panel title="Operations and exit">
          <div class="grid g2">{F('growth', 'EBITDA growth', '% a year')}{F('conv', 'Cash conversion', '% of EBITDA')}{F('tax', 'Tax rate', '%')}{F('years', 'Hold period', 'years')}{F('exit', 'Exit multiple', 'x')}</div>
          <p class="muted" style="font-size:12px;margin:0">Cash conversion = cash left from EBITDA after tax on operating profit, capex and working capital, before interest. Fees ignored.</p>
        </Panel>
      </div>
      {r.error ? <div class="notice warn" role="alert">{r.error}.</div> : (
        <>
          <div class="grid g4 keep2">
            <Kpi label="Purchase EV" value={n0(r.ev)} />
            <Kpi label="Equity invested" value={n0(r.equityIn)} />
            <Kpi label="MOIC" value={mult(r.moic)} tone={r.moic >= 2 ? 'up' : r.moic < 1 ? 'down' : ''} />
            <Kpi label="IRR" value={pct(r.irr)} tone={r.irr >= 0.2 ? 'up' : r.irr < 0.1 ? 'down' : ''} />
          </div>
          <div class="grid g2">
            <Panel title="Sources and uses" flush>
              <table class="tbl"><tbody>
                <tr><td>Debt</td><td>{n0(debt0)}</td></tr>
                <tr><td>Sponsor equity</td><td>{n0(r.equityIn)}</td></tr>
                <tr class="total"><td>= Purchase price (EV)</td><td>{n0(r.ev)}</td></tr>
              </tbody></table>
            </Panel>
            <Panel title="Where the gain came from" flush>
              <table class="tbl"><tbody>
                <tr><td>EBITDA growth</td><td>{n0(attr.growth)}</td></tr>
                <tr><td>Multiple change</td><td>{n0(attr.multiple)}</td></tr>
                <tr><td>Debt paydown and cash</td><td>{n0(attr.delever)}</td></tr>
                <tr class="total"><td>= Equity gain</td><td>{n0(r.equityOut - r.equityIn)}</td></tr>
              </tbody></table>
            </Panel>
          </div>
          <Panel title="Debt schedule" flush>
            <div class="scroll-x"><table class="tbl">
              <thead><tr><th>Year</th>{r.rows.map((x) => <th>{x.year}</th>)}</tr></thead>
              <tbody>
                <tr><td>EBITDA</td>{r.rows.map((x) => <td>{n1(x.ebitda)}</td>)}</tr>
                <tr><td>Interest</td>{r.rows.map((x) => <td>{n1(x.interest)}</td>)}</tr>
                <tr><td>Cash after interest</td>{r.rows.map((x) => <td class={x.fcf < 0 ? 'down' : ''}>{n1(x.fcf)}</td>)}</tr>
                <tr class="total"><td>Debt at year end</td>{r.rows.map((x) => <td>{n1(x.debt)}</td>)}</tr>
              </tbody>
            </table></div>
          </Panel>
          <Panel title="Debt over time"><Chart type="line" labels={['Entry', ...r.rows.map((x) => 'Y' + x.year)]} datasets={[{ label: 'Debt', data: [debt0, ...r.rows.map((x) => +x.debt.toFixed(1))], tension: 0.2 }]} height={200} /></Panel>
          <Panel title="IRR sensitivity: exit multiple (across) vs EBITDA growth (down)" flush>
            <div class="scroll-x"><table class="tbl">
              <thead><tr><th>Growth \ Exit</th>{exitGrid.map((e) => <th>{e.toFixed(1)}x</th>)}</tr></thead>
              <tbody>{growGrid.map((g) => <tr><td>{g.toFixed(0)}%</td>{exitGrid.map((e) => { const v = run(s, { growth: String(g), exit: String(e) }); return <td class={v.irr >= 0.2 ? 'up' : v.irr < 0.1 ? 'down' : ''}>{v.error ? '–' : pct(v.irr)}</td>; })}</tr>)}</tbody>
            </table></div>
          </Panel>
        </>
      )}
    </BuildShell>
  );
}
