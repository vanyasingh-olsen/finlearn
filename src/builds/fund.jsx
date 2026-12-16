import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { fund } from '../lib/fin.js';
import { num, n0, n1, n2, pct, x as mult } from '../lib/util.js';

export const DEF = { id: 'fund', level: 'v2', name: 'VC fund model', blurb: 'See how a venture fund turns a few winners into returns after fees and carry.' };
const D = { name: 'Fund I', size: '100', fee: '2', years: '10', carry: '20', deploy: '4', exit: '10', s1: '50', m1: '0', s2: '35', m2: '1.5', s3: '15', m3: '15' };

export function calc(s) {
  const f = (k) => num(s[k]);
  const total = f('s1') + f('s2') + f('s3') || 1;
  return fund({ size: f('size'), feePct: f('fee') / 100, years: f('years'), carryPct: f('carry') / 100, deployYears: Math.max(1, f('deploy')), exitYear: Math.max(1, f('exit')), buckets: [1, 2, 3].map((i) => ({ share: f('s' + i) / total, moic: f('m' + i) })) });
}

export default function Fund({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const f = (k) => num(s[k]);
  const r = calc(s);
  const F = (k, label, suffix) => <NumInput label={label} suffix={suffix} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const total = f('s1') + f('s2') + f('s3');
  const winners = calc({ ...s, m3: '0' });
  const summary = [['Gross MOIC', mult(r.grossMoic)], ['Net TVPI', mult(r.tvpi)], ['Net IRR', pct(r.irr)], ['Carry paid', n1(r.carry)]];
  const inputs = [['Fund', s.name], ['Size', s.size], ['Fee % a year', s.fee], ['Fee years', s.years], ['Carry %', s.carry], ['Deploy years', s.deploy], ['Return year', s.exit], ['Losers', `${s.s1}% at ${s.m1}x`], ['Middle', `${s.s2}% at ${s.m2}x`], ['Winners', `${s.s3}% at ${s.m3}x`]];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`Fund model: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Start with the sample: half the money in companies that fail, a third in middling ones and 15% in big winners. Read the net TVPI.',
        'Set the winners\' multiple to 5x. Does the fund still beat 1.0x after fees? This is the power law at work.',
        'Raise the fund size to 500 with the same percentages. What changes about the outcome you need?',
        'Write down: how many winners does your fund need, and is that realistic for the stage you invest in?',
      ]}>
      <div class="grid g2">
        <Panel title="Fund terms">
          <div style="margin-bottom:10px"><label>Fund name</label><input aria-label="Fund name" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('size', 'Fund size')}{F('fee', 'Management fee', '% a year')}{F('years', 'Fee years')}{F('carry', 'Carry', '%')}{F('deploy', 'Invest over', 'years')}{F('exit', 'Money returned in year')}</div>
        </Panel>
        <Panel title="Where the money goes (share of invested capital)">
          <div class="grid g3" style="grid-template-columns:repeat(2,1fr)">
            {F('s1', 'Losers share', '%')}{F('m1', 'Losers multiple', 'x')}{F('s2', 'Middle share', '%')}{F('m2', 'Middle multiple', 'x')}{F('s3', 'Winners share', '%')}{F('m3', 'Winners multiple', 'x')}
          </div>
          {Math.round(total) !== 100 && <div class="notice warn">Shares add up to {n0(total)}%. They are scaled to 100%.</div>}
        </Panel>
      </div>
      <div class="grid g4 keep2">
        <Kpi label="Gross MOIC" value={mult(r.grossMoic)} />
        <Kpi label="Net TVPI to LPs" value={mult(r.tvpi)} tone={r.tvpi >= 3 ? 'up' : r.tvpi < 1 ? 'down' : ''} />
        <Kpi label="Net IRR" value={pct(r.irr)} />
        <Kpi label="Carry earned" value={n1(r.carry)} />
      </div>
      <Panel title="Where the money goes" flush>
        <table class="tbl"><tbody>
          <tr><td>Fund size (committed)</td><td>{n1(f('size'))}</td></tr>
          <tr><td>− Management fees over life</td><td>{n1(r.fees)}</td></tr>
          <tr class="total"><td>= Invested in companies</td><td>{n1(r.invested)}</td></tr>
          <tr><td>Gross proceeds</td><td>{n1(r.gross)}</td></tr>
          <tr><td>− Carry to the GP</td><td>{n1(r.carry)}</td></tr>
          <tr class="total"><td>= Net to LPs</td><td>{n1(r.net)}</td></tr>
        </tbody></table>
      </Panel>
      <Panel title="Without the winners">
        <p style="margin:0">If the winners return 0x instead, net TVPI falls to <b class={winners.tvpi < 1 ? 'down' : ''}>{mult(winners.tvpi)}</b>. That one bucket decides the fund. A typical target is a net 3x for a top-quartile fund: you can read the gap between your answer and that from the multiple above.</p>
      </Panel>
      <Panel title="LP cash flows by year (negative = paid in)">
        <Chart labels={r.flows.map((_, i) => 'Y' + i)} datasets={[{ label: 'Net cash flow', data: r.flows.map((v) => +v.toFixed(1)) }]} height={200} />
      </Panel>
    </BuildShell>
  );
}
