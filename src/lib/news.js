import { useEffect, useState } from 'preact/hooks';
import { fetchLive } from './live.js';

let cache; // undefined = not asked, null = failed
const subs = new Set();
let started = false;

function start() {
  if (started) return;
  started = true;
  fetch('news.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((j) => (cache = j))
    .catch(() => (cache = null))
    .finally(() => subs.forEach((f) => f(cache)));
}

/** Reload news.json, then add live headlines from the source feeds. Resolves the news object, or null if nothing loaded. */
export async function refreshNews() {
  let base = null;
  try {
    const r = await fetch('news.json', { cache: 'reload' });
    if (r.ok) base = await r.json();
  } catch {
    /* offline: live headlines below may still work */
  }
  base ||= cache;
  let live = [];
  try {
    live = await fetchLive(base?.items || []);
  } catch {
    /* keep the saved news */
  }
  if (!base && !live.length) return null;
  cache = { mode: 'headlines', ...base, items: [...live, ...(base?.items || [])], liveAt: live.length ? new Date().toISOString() : base?.liveAt };
  subs.forEach((f) => f(cache));
  return cache;
}

/** undefined while loading, null if unavailable, else the news object. */
export function useNews() {
  const [n, set] = useState(cache);
  useEffect(() => {
    subs.add(set);
    start();
    set(cache);
    return () => subs.delete(set);
  }, []);
  return n;
}
