import { Panel, Kpi, NumInput } from '../components.jsx';
import { BuildShell, useBuild } from './shell.jsx';
import { merger } from '../lib/fin.js';
import { num, n0, n1, n2, pct } from '../lib/util.js';

export const DEF = { id: 'merger', level: 'c5', name: 'Merger model', blurb: 'Does buying a company raise or lower the buyer\'s earnings per share?' };
const D = { name: 'Buyer buys Target', acqNi: '1000', acqShares: '500', acqPrice: '40', tgtNi: '150', tgtShares: '100', tgtPrice: '12', offer: '16', cash: '50', rate: '9', tax: '25', syn: '30' };

export function calc(s) {
  const f = (k) => num(s[k]);
  return merger({ acqNi: f('acqNi'), acqShares: f('acqShares'), acqPrice: f('acqPrice'), tgtNi: f('tgtNi'), tgtShares: f('tgtShares'), offerPrice: f('offer'), cashPct: f('cash') / 100, rate: f('rate') / 100, tax: f('tax') / 100, synergies: f('syn') });
}

export default function Merger({ saved }) {
  const [s, patch] = useBuild(D, saved);
  const f = (k) => num(s[k]);
  const r = calc(s);
  const F = (k, label, suffix) => <NumInput label={label} suffix={suffix} value={s[k]} onChange={(v) => patch({ [k]: v })} />;
  const premium = f('offer') / f('tgtPrice') - 1;
  const acqPe = f('acqPrice') / r.eps0;
  const dealPe = r.price / f('tgtNi');
  const grid = [0, 25, 50, 75, 100];
  const synGrid = [0, 0.5, 1, 1.5, 2].map((m) => Math.round(f('syn') * m));
  const summary = [['Standalone EPS', n2(r.eps0)], ['Pro forma EPS', n2(r.eps1)], ['Accretion', pct(r.accretion)], ['Break-even synergies', r.breakevenSynergies <= 0 ? 'none needed' : n0(r.breakevenSynergies)]];
  const inputs = [['Deal', s.name], ['Buyer net income', s.acqNi], ['Buyer shares', s.acqShares], ['Buyer share price', s.acqPrice], ['Target net income', s.tgtNi], ['Target shares', s.tgtShares], ['Target price', s.tgtPrice], ['Offer per share', s.offer], ['Paid in cash %', s.cash], ['Interest %', s.rate], ['Tax %', s.tax], ['Synergies (pre-tax)', s.syn]];
  return (
    <BuildShell def={DEF} saved={saved} state={s} title={`Merger model: ${s.name}`} summary={summary} inputs={inputs}
      guide={[
        'Pick a real deal (for example a listed acquirer buying a listed target) and enter their net income, shares and prices.',
        'Move the cash share from 0% to 100%. Which mix gives the highest EPS? Compare the buyer P/E with the price paid for earnings.',
        'Set synergies to zero. Is the deal still accretive? How big must synergies be to break even?',
        'Raise the interest rate by 3 points and see how the cash route changes. Write what you conclude.',
      ]}>
      <div class="grid g2">
        <Panel title="Buyer">
          <div style="margin-bottom:10px"><label>Deal name</label><input aria-label="Deal name" style="font-family:var(--sans)" value={s.name} onInput={(e) => patch({ name: e.currentTarget.value })} /></div>
          <div class="grid g2">{F('acqNi', 'Net income')}{F('acqShares', 'Shares')}{F('acqPrice', 'Share price')}</div>
        </Panel>
        <Panel title="Target and offer">
          <div class="grid g2">{F('tgtNi', 'Net income')}{F('tgtShares', 'Shares')}{F('tgtPrice', 'Current price')}{F('offer', 'Offer per share')}</div>
          <p class="muted" style="font-size:12px;margin:0">Premium {pct(premium)} · deal P/E {n1(dealPe)}x vs buyer P/E {n1(acqPe)}x</p>
        </Panel>
      </div>
      <Panel title="Financing and synergies">
        <div class="grid g4 keep2">{F('cash', 'Paid in cash', '%')}{F('rate', 'Interest on new debt', '%')}{F('tax', 'Tax rate', '%')}{F('syn', 'Synergies, pre-tax')}</div>
      </Panel>
      <div class="grid g4 keep2">
        <Kpi label="Standalone EPS" value={n2(r.eps0)} />
        <Kpi label="Pro forma EPS" value={n2(r.eps1)} />
        <Kpi label="Accretion" value={pct(r.accretion)} tone={r.accretion >= 0 ? 'up' : 'down'} />
        <Kpi label="Break-even synergies" value={r.breakevenSynergies <= 0 ? 'none needed' : n0(r.breakevenSynergies)} />
      </div>
      <Panel title="How the deal is paid for" flush>
        <table class="tbl"><tbody>
          <tr><td>Equity purchase price</td><td>{n0(r.price)}</td></tr>
          <tr><td>Paid with new debt</td><td>{n0(r.cash)}</td></tr>
          <tr><td>Paid with new shares</td><td>{n0(r.stock)}</td></tr>
          <tr><td>New shares issued</td><td>{n1(r.newShares)}</td></tr>
          <tr><td>After-tax interest on new debt</td><td>{n1(r.interest)}</td></tr>
          <tr class="total"><td>Pro forma net income</td><td>{n1(r.pfNi)}</td></tr>
          <tr><td>Pro forma shares</td><td>{n1(r.pfShares)}</td></tr>
        </tbody></table>
      </Panel>
      <Panel title="Accretion: % paid in cash (down) vs synergies (across)" flush>
        <div class="scroll-x"><table class="tbl">
          <thead><tr><th>Cash \ Synergies</th>{synGrid.map((x) => <th>{n0(x)}</th>)}</tr></thead>
          <tbody>{grid.map((c) => <tr><td>{c}%</td>{synGrid.map((x) => { const v = calc({ ...s, cash: String(c), syn: String(x) }); return <td class={v.accretion >= 0 ? 'up' : 'down'}>{pct(v.accretion)}</td>; })}</tr>)}</tbody>
        </table></div>
      </Panel>
    </BuildShell>
  );
}
