import { useEffect, useRef, useState } from 'preact/hooks';
import { Flame, Zap, Trophy } from 'lucide-preact';
import { useStore, streak } from '../lib/store.js';
import { xpOf, levelOf } from '../lib/xp.js';

export function XpChip() {
  const s = useStore();
  const L = levelOf(xpOf(s));
  return (
    <a class="xpchip" href="#/learn" title={`${xpOf(s)} XP · ${L.name}`}>
      <span class="lvbadge">{L.lv}</span>
      <span class="xpbar" aria-hidden="true"><i style={{ width: L.pct + '%' }} /></span>
      <span class="xpnum"><Zap size={12} aria-hidden="true" /> {xpOf(s)}</span>
    </a>
  );
}

export function Hero() {
  const s = useStore();
  const xp = xpOf(s);
  const L = levelOf(xp);
  const st = streak(s.days);
  const week = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    return { k: d.toISOString().slice(0, 10), l: d.toLocaleDateString('en-GB', { weekday: 'narrow' }) };
  });
  return (
    <section class="hero" aria-label="Your progress">
      <div class="hero-main">
        <div class="hero-lv"><span>LEVEL</span><b>{L.lv}</b></div>
        <div class="hero-txt">
          <h2>{L.name}</h2>
          <div class="hero-bar" role="progressbar" aria-valuenow={L.pct} aria-valuemin="0" aria-valuemax="100" aria-label={`Progress to ${L.next}`}><i style={{ width: Math.max(L.pct, 4) + '%' }} /></div>
          <p>{L.span - L.into} XP to <b>{L.next}</b></p>
        </div>
      </div>
      <div class="hero-streak">
        <div class="flame"><Flame size={22} aria-hidden="true" /> <b>{st}</b> day streak</div>
        <div class="week" role="img" aria-label="Last 7 days">
          {week.map((d) => <span key={d.k} class={(s.days || []).includes(d.k) ? 'on' : ''}>{d.l}</span>)}
        </div>
      </div>
    </section>
  );
}

const COLORS = ['#0FA968', '#FFC53D', '#FF6B57', '#3B82F6', '#F472B6', '#2EE59D'];

/** Celebrates level-ups, passed quizzes and finished builds by watching progress change. */
export function Celebrate() {
  const s = useStore();
  const prev = useRef(null);
  const [toast, setToast] = useState(null);
  const [bits, setBits] = useState([]);
  useEffect(() => {
    const cur = { xp: xpOf(s), lv: levelOf(xpOf(s)).lv, pass: Object.values(s.quiz).filter((p) => p >= 70).length, built: Object.keys(s.built).length };
    const p = prev.current;
    prev.current = cur;
    if (!p) return;
    let msg = null;
    if (cur.lv > p.lv) msg = [`Level ${cur.lv}`, `You are now ${levelOf(cur.xp).name}`];
    else if (cur.built > p.built) msg = ['Build complete', '+100 XP. Save it to your portfolio'];
    else if (cur.pass > p.pass) msg = ['Quiz passed', '+50 XP. Next level unlocked'];
    if (!msg) return;
    setToast(msg);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBits([...Array(46)].map((_, i) => ({ i, x: Math.random() * 100, d: Math.random() * 0.4, r: Math.random() * 360, c: COLORS[i % COLORS.length], w: 6 + Math.random() * 6 })));
    }
    const t = setTimeout(() => { setToast(null); setBits([]); }, 3800);
    return () => clearTimeout(t);
  }, [s]);
  return (
    <>
      {bits.length > 0 && (
        <div class="confetti" aria-hidden="true">
          {bits.map((b) => <i key={b.i} style={{ left: b.x + '%', background: b.c, width: b.w + 'px', height: b.w * 0.5 + 'px', animationDelay: b.d + 's', '--r': b.r + 'deg' }} />)}
        </div>
      )}
      {toast && (
        <div class="toast" role="status">
          <Trophy size={22} aria-hidden="true" />
          <div><b>{toast[0]}</b><span>{toast[1]}</span></div>
        </div>
      )}
    </>
  );
}
