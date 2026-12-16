import { Lock, Check } from 'lucide-preact';
import { PageHead, Panel, Back } from '../components.jsx';
import { useStore } from '../lib/store.js';
import { LEVEL, levelState } from '../content/curriculum.js';
import Ratios, { DEF as RATIOS } from '../builds/ratios.jsx';
import Dcf, { DEF as DCF } from '../builds/dcf.jsx';
import Comps, { DEF as COMPS } from '../builds/comps.jsx';
import Lbo, { DEF as LBO } from '../builds/lbo.jsx';
import CapTable, { DEF as CAP } from '../builds/captable.jsx';
import Merger, { DEF as MERGER } from '../builds/merger.jsx';
import Fund, { DEF as FUND } from '../builds/fund.jsx';
import Saas, { DEF as SAAS } from '../builds/saas.jsx';

const BUILDS = [
  { def: RATIOS, C: Ratios },
  { def: DCF, C: Dcf },
  { def: COMPS, C: Comps },
  { def: LBO, C: Lbo },
  { def: CAP, C: CapTable },
  { def: MERGER, C: Merger },
  { def: FUND, C: Fund },
  { def: SAAS, C: Saas },
];

export function Build({ path }) {
  const s = useStore();
  const [id, saveId] = path;
  const b = BUILDS.find((x) => x.def.id === id);
  if (b) {
    const lvl = LEVEL[b.def.level];
    const st = levelState(s, lvl);
    if (!st.buildOpen) {
      return (
        <div class="stack">
          <Back to="/build">Builds</Back>
          <div class="panel empty">This build unlocks when you pass the quiz for "{lvl.title}". <a href={`#/learn/${lvl.id}`}>Go to the level</a></div>
        </div>
      );
    }
    const saved = saveId ? s.portfolio.find((p) => p.id === saveId) : null;
    return <b.C key={saveId || 'new'} saved={saved} />;
  }
  return (
    <div class="stack">
      <PageHead title="Build" sub="Real models and dashboards, step by step. Each one you finish goes into your portfolio." />
      <Panel flush>
        <div class="rows">
          {BUILDS.map(({ def }) => {
            const lvl = LEVEL[def.level];
            const st = levelState(s, lvl);
            const Wrap = st.buildOpen ? 'a' : 'div';
            return (
              <Wrap class={'item lvl' + (st.buildOpen ? '' : ' locked')} href={st.buildOpen ? `#/build/${def.id}` : undefined}>
                <span class="n" style="border:0">{st.built ? <Check size={18} color="var(--up)" aria-label="Finished" /> : st.buildOpen ? '▸' : <Lock size={15} aria-label="Locked" />}</span>
                <span><b>{def.name}</b><span class="muted" style="display:block;font-size:13px">{st.buildOpen ? def.blurb : `Pass the "${lvl.title}" quiz to unlock`}</span></span>
                <span />
              </Wrap>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
