import { useState, useEffect, useRef } from 'preact/hooks';
import { Save } from 'lucide-preact';
import { Panel, Back, PageHead } from '../components.jsx';
import { useStore, savePortfolio, markBuilt } from '../lib/store.js';
import { go } from '../lib/util.js';

/** Build state: strings (so typing "0." works). Restores from a saved portfolio piece when editing. */
export function useBuild(defaults, saved) {
  const [state, setState] = useState({ ...defaults, ...(saved?.data || {}) });
  const patch = (p) => setState((s) => ({ ...s, ...p }));
  return [state, patch, setState];
}

export function BuildShell({ def, saved, state, title, summary, inputs, guide, children }) {
  const s = useStore();
  const [note, setNote] = useState(saved?.note || '');
  const [done, setDone] = useState(false);
  const save = () => {
    const id = saved?.id || Math.random().toString(36).slice(2, 10);
    savePortfolio({ id, build: def.id, title: title || def.name, summary, inputs, data: state, note });
    if (def.level) markBuilt(def.level);
    setDone(true);
    setTimeout(() => go('/portfolio/' + id), 600);
  };
  return (
    <div class="stack">
      <Back to="/build">Builds</Back>
      <PageHead title={def.name} sub={def.blurb} />
      {guide && (
        <Panel title="Guide" flush>
          <ol style="margin:0;padding:12px 14px 12px 32px">
            {guide.map((g) => <li style="margin:4px 0">{g}</li>)}
          </ol>
        </Panel>
      )}
      {children}
      <Panel title="My findings">
        <textarea aria-label="Findings" placeholder="What did you learn? Answer the guide questions in your own words. This goes into the portfolio piece." value={note} onInput={(e) => setNote(e.currentTarget.value)} />
      </Panel>
      <div class="row noprint">
        <button class="primary" onClick={save} disabled={done}><Save size={15} /> {done ? 'Saved' : 'Save to portfolio'}</button>
        <span class="muted" style="font-size:13px">{s.built[def.level] ? 'Level build finished.' : 'Saving finishes this level.'}</span>
      </div>
    </div>
  );
}

export function Chart({ type = 'bar', labels, datasets, options = {}, height = 260 }) {
  const ref = useRef();
  const key = JSON.stringify([type, labels, datasets]);
  useEffect(() => {
    let chart;
    let dead = false;
    import('chart.js/auto').then(({ default: C }) => {
      if (dead || !ref.current) return;
      const css = getComputedStyle(document.documentElement);
      const v = (n) => css.getPropertyValue(n).trim();
      C.defaults.color = v('--muted');
      C.defaults.font.family = v('--mono');
      C.defaults.font.size = 11;
      chart = new C(ref.current, {
        type,
        data: { labels, datasets: datasets.map((d) => ({ borderColor: v('--accent'), backgroundColor: v('--accent'), ...d })) },
        options: {
          responsive: true, maintainAspectRatio: false, animation: false,
          plugins: { legend: { display: datasets.length > 1, labels: { boxWidth: 10 } } },
          scales: type === 'doughnut' || type === 'pie' ? {} : { x: { grid: { color: v('--line') } }, y: { grid: { color: v('--line') } } },
          ...options,
        },
      });
    });
    return () => { dead = true; chart?.destroy(); };
  }, [key]);
  return <div class="chart-box" style={`height:${height}px`}><canvas ref={ref} role="img" aria-label="Chart" /></div>;
}
