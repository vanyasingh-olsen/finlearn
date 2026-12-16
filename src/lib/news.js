import { useEffect, useState } from 'preact/hooks';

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
