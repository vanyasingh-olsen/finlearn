import { useEffect, useState } from 'preact/hooks';

export function useHash() {
  const [h, setH] = useState(location.hash.slice(1) || '/today');
  useEffect(() => {
    const f = () => {
      setH(location.hash.slice(1) || '/today');
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return h;
}

export const go = (p) => (location.hash = p);

const fmt = (d, o = {}) => Number.isFinite(d) ? d.toLocaleString('en-IN', o) : '–';
export const n0 = (v) => fmt(v, { maximumFractionDigits: 0 });
export const n1 = (v) => fmt(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const n2 = (v) => fmt(v, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const pct = (v, d = 1) => (Number.isFinite(v) ? (v * 100).toFixed(d) + '%' : '–');
export const x = (v) => (Number.isFinite(v) ? v.toFixed(1) + 'x' : '–');
export const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

export function ago(iso) {
  const d = (Date.now() - new Date(iso).getTime()) / 36e5;
  if (!Number.isFinite(d)) return '';
  if (d < 1) return 'now';
  if (d < 24) return Math.floor(d) + 'h';
  return Math.floor(d / 24) + 'd';
}
