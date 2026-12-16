import { Plus, X } from 'lucide-preact';
import { Panel, NumInput } from '../components.jsx';
import { BuildShell, useBuild, Chart } from './shell.jsx';
import { priceRound, sum } from '../lib/fin.js';
import { num, n0, n1, n2, pct } from '../lib/util.js';

export const DEF = { id: 'captable', level: 'v1', name: 'Cap table and dilution', blurb: 'Track who owns what across funding rounds, including the option pool.' };
const CRORE = 1e7; // money inputs are in ₹ crore, share prices shown in ₹
const D = {
  name: 'Startup',
  founders: [{ name: 'Founder A', shares: '5000000' }, { name: 'Founder B', shares: '3000000' }],
  pool: '1000000',
  rounds: [
    { name: 'Seed', pre: '8', invest: '2', pool: '10' },
    { name: 'Series A', pre: '40', invest: '10', pool: '10' },
  ],
  exit: '300',
};

/** Walks all rounds. Returns stages (each with holders and round info) or an error. */
export function walk(s) {
  let holders = [...s.founders.map((f) => ({ name: f.name || 'Founder', shares: num(f.shares) })), ...(num(s.pool) > 0 ? [{ name: 'Option pool', shares: num(s.pool) }] : [])];
  const stages = [{ label: 'Start', holders, price: NaN, post: NaN }];
  for (const r of s.rounds) {
    const res = priceRound(holders, { name: r.name || 'Round', pre: num(r.pre), invest: num(r.invest), poolPct: num(r.pool) / 100 });
    if (res.error) return { error: `${r.name}: ${res.error}` };
    if (!(num(r.pre) > 0)) return { error: `${r.name}: pre-money must be above zero` };
    holders = res.holders;
    stages.push({ label: r.name, holders, price: res.price, post: res.post });
  }
  return { stages };
}

export default function CapTable({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const w = walk(s);
  const setF = (i, k, v) => patch({ founders: s.founders.map((f, j) => (j === i ? { ...f, [k]: v } : f)) });
  const setR = (i, k, v) => patch({ rounds: s.rounds.map((r, j) => (j === i ? { ...r, [k]: v } : r)) });
  const last = w.stages?.[w.stages.length - 1];
  const names = last ? last.holders.map((h) => h.name) : [];
  const own = (stage, name) => {
    const t = sum(stage.holders.map((h) => h.shares));
    return (stage.holders.find((h) => h.name === name)?.shares ?? 0) / t;
  };
  const founderNow = last ? s.founders.map((f) => own(last, f.name || 'Founder')) : [];
  const summary = w.error ? [['Error', w.error]] : [['Post-money (last round)', n1(last.post)], ['Founders combined', pct(sum(founderNow))], ['Last price / share (₹)', n2(last.price * CRORE)], ['Rounds', String(s.rounds.length)]];
  const inputs = [['Company', s.name], ...s.founders.map((f) => [f.name, n0(num(f.shares)) + ' shares']), ['Initial pool', s.pool], ...s.rounds.map((r) => [r.name, `pre ${r.pre}, invest ${r.invest}, pool target ${r.pool}%`])];

  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`Cap table: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Model a real startup you know: founders, an initial pool, and the rounds publicly reported (use ₹ crore).',
        'Set the pool target to 0% in Seed, then to 10%. Compare founder ownership: that is the option pool shuffle.',
        'Add a Series B. How much do founders hold in total after all rounds? Is that healthy?',
        'Change the exit value: what do the founders take home? Remember real deals have liquidation preferences, which this simple view ignores.',
      ]}>
      <div class="grid g2">
        <Panel title="Founders and pool" right={<button class="sm" onClick={() => patch({ founders: [...s.founders, { name: 'Founder', shares: '1000000' }] })}><Plus size={13} /> Add</button>}>
          <div style="margin-bottom:10px"><label>Company</label><input aria-label="Company" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          {s.founders.map((f, i) => (
            <div class="row" style="margin-bottom:8px;flex-wrap:nowrap">
              <input style="font-family:var(--sans)" aria-label="Founder name" value={f.name} onInput={(e) => setF(i, 'name', e.currentTarget.value)} />
              <input type="number" inputMode="numeric" aria-label="Shares" value={f.shares} onInput={(e) => setF(i, 'shares', e.currentTarget.value)} />
              {s.founders.length > 1 && <button class="ghost sm icon-btn" aria-label="Remove" onClick={() => patch({ founders: s.founders.filter((_, j) => j !== i) })}><X size={14} /></button>}
            </div>
          ))}
          <NumInput label="Option pool shares at start" value={s.pool} onChange={(v) => patch({ pool: v })} />
        </Panel>
        <Panel title="Rounds (₹ crore)" right={<button class="sm" onClick={() => patch({ rounds: [...s.rounds, { name: 'Series ' + String.fromCharCode(64 + s.rounds.length), pre: '100', invest: '20', pool: '10' }] })}><Plus size={13} /> Add round</button>}>
          {s.rounds.map((r, i) => (
            <div style="margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--line)">
              <div class="row" style="flex-wrap:nowrap;margin-bottom:6px">
                <input style="font-family:var(--sans)" aria-label="Round name" value={r.name} onInput={(e) => setR(i, 'name', e.currentTarget.value)} />
                <button class="ghost sm icon-btn" aria-label={`Remove ${r.name}`} onClick={() => patch({ rounds: s.rounds.filter((_, j) => j !== i) })}><X size={14} /></button>
              </div>
              <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:8px">
                <NumInput label="Pre-money" value={r.pre} onChange={(v) => setR(i, 'pre', v)} />
                <NumInput label="Invested" value={r.invest} onChange={(v) => setR(i, 'invest', v)} />
                <NumInput label="Pool target %" value={r.pool} onChange={(v) => setR(i, 'pool', v)} />
              </div>
            </div>
          ))}
        </Panel>
      </div>
      {w.error ? <div class="notice warn" role="alert">{w.error}.</div> : (
        <>
          <Panel title="Ownership after each round" flush>
            <div class="scroll-x"><table class="tbl">
              <thead><tr><th>Holder</th>{w.stages.map((st) => <th>{st.label}</th>)}</tr></thead>
              <tbody>
                {names.map((n) => <tr><td>{n}</td>{w.stages.map((st) => <td>{pct(own(st, n))}</td>)}</tr>)}
                <tr class="total"><td>Price / share (₹)</td>{w.stages.map((st) => <td>{n2(st.price * CRORE)}</td>)}</tr>
                <tr><td>Post-money (₹ crore)</td>{w.stages.map((st) => <td>{n1(st.post)}</td>)}</tr>
              </tbody>
            </table></div>
          </Panel>
          <div class="grid g2">
            <Panel title="Final ownership"><Chart type="doughnut" labels={names} datasets={[{ data: names.map((n) => +(own(last, n) * 100).toFixed(2)), backgroundColor: names.map((_, i) => `hsl(${(i * 47 + 35) % 360} 55% ${i % 2 ? 55 : 45}%)`), borderColor: 'transparent' }]} options={{ plugins: { legend: { display: true, position: 'right' } } }} height={240} /></Panel>
            <Panel title="If the company sells for…" >
              <NumInput label="Exit value (₹ crore)" value={s.exit} onChange={(v) => patch({ exit: v })} />
              <table class="tbl"><tbody>
                {names.map((n) => <tr><td>{n}</td><td>{n1(own(last, n) * num(s.exit))}</td></tr>)}
              </tbody></table>
              <p class="muted" style="font-size:12px;margin:8px 0 0">Simple pro-rata split. Real deals pay preferred investors first (liquidation preference).</p>
            </Panel>
          </div>
        </>
      )}
    </BuildShell>
  );
}
