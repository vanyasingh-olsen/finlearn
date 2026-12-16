import { streak } from './store.js';

const n = (o) => Object.keys(o || {}).length;

/** XP is derived from saved progress, so it syncs and never drifts. */
export function xpOf(s) {
  const quizPass = Object.values(s.quiz || {}).filter((p) => p >= 70).length;
  return (
    n(s.lessons) * 10 +
    quizPass * 50 +
    n(s.built) * 100 +
    n(s.cards) * 2 +
    n(s.portfolio ? Object.fromEntries(s.portfolio.map((p, i) => [i, 1])) : {}) * 25 +
    (s.days || []).length * 5
  );
}

const NAMES = ['Intern', 'Analyst', 'Senior Analyst', 'Associate', 'Senior Associate', 'VP', 'Director', 'Principal', 'Partner', 'Managing Director'];
const need = (lv) => 60 * lv * (lv - 1) / 2 * 1 + (lv - 1) * 0; // xp needed to reach level lv (lv 1 = 0)

export function levelOf(xp) {
  let lv = 1;
  while (xp >= need(lv + 1)) lv++;
  const lo = need(lv);
  const hi = need(lv + 1);
  return { lv, name: NAMES[Math.min(lv - 1, NAMES.length - 1)], into: xp - lo, span: hi - lo, pct: Math.round(((xp - lo) / (hi - lo)) * 100), next: NAMES[Math.min(lv, NAMES.length - 1)] };
}

export const goalToday = (s) => {
  const d = new Date().toISOString().slice(0, 10);
  return (s.days || []).includes(d);
};
export { streak };
