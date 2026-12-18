import feeds from '../../scripts/feeds.json';

// rss2json is a free, keyless public relay that returns a feed as JSON with CORS open
// (browsers cannot read most RSS feeds directly). It only sees the public feed address.
const RELAY = 'https://api.rss2json.com/v1/api.json?rss_url=';
const key = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const strip = (h = '') => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function pull(feed) {
  try {
    const r = await fetch(RELAY + encodeURIComponent(feed.url), { signal: AbortSignal.timeout(15000) });
    const j = await r.json();
    if (j.status !== 'ok') return [];
    return j.items.map((i) => {
      const t = Date.parse(String(i.pubDate).replace(' ', 'T') + 'Z'); // relay gives UTC "YYYY-MM-DD HH:MM:SS"
      return { title: strip(i.title), url: i.link, source: feed.name, topic: feed.topic, t, summary: strip(i.description).slice(0, 220) };
    });
  } catch {
    return [];
  }
}

/** Fresh headlines (last 24h) from the source feeds, minus stories already in `known`. No AI impact note: that arrives with the next scheduled build. */
export async function fetchLive(known) {
  const seenU = new Set(known.map((k) => k.url.split('?')[0]));
  const seenT = new Set(known.map((k) => key(k.title)));
  const out = [];
  for (const i of (await Promise.all(feeds.map(pull))).flat()) {
    if (!i.title || !/^https?:/.test(i.url) || (i.t && Date.now() - i.t > 864e5)) continue;
    const u = i.url.split('?')[0], k = key(i.title);
    if (seenU.has(u) || seenT.has(k)) continue;
    seenU.add(u);
    seenT.add(k);
    out.push(i);
  }
  return out
    .sort((a, b) => (b.t || 0) - (a.t || 0))
    .slice(0, 60)
    .map(({ t, ...i }) => ({ ...i, live: true, published: t ? new Date(t).toISOString() : undefined }));
}
