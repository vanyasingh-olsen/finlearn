import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', textNodeName: '#t', processEntities: true });
export const TOPICS = ['Markets', 'India', 'VC and deals', 'Macro', 'AI', 'Regulation'];

const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const text = (v) => (v == null ? '' : typeof v === 'object' ? text(v['#t'] ?? '') : String(v));
export const strip = (h) => text(h).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** Parse RSS 2.0 or Atom into {title, url, published, snippet}. Throws on non-feed input. */
export function parseFeed(xml) {
  const doc = parser.parse(xml);
  const rssItems = arr(doc?.rss?.channel?.item ?? doc?.['rdf:RDF']?.item);
  const atomItems = arr(doc?.feed?.entry);
  if (!rssItems.length && !atomItems.length && !doc?.rss && !doc?.feed && !doc?.['rdf:RDF']) throw new Error('not a feed');
  const out = [];
  for (const i of rssItems) {
    out.push({ title: strip(i.title), url: text(i.link) || text(i.guid), published: text(i.pubDate || i['dc:date']), snippet: strip(i.description || i['content:encoded']).slice(0, 400) });
  }
  for (const e of atomItems) {
    const links = arr(e.link);
    const alt = links.find((l) => !l['@rel'] || l['@rel'] === 'alternate') || links[0];
    out.push({ title: strip(e.title), url: alt?.['@href'] || '', published: text(e.updated || e.published), snippet: strip(e.summary || e.content).slice(0, 400) });
  }
  return out.filter((i) => i.title && /^https?:\/\//.test(i.url));
}

const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
/** Drop repeated headlines (same normalised title, or same URL). Keeps first seen. */
export function dedupe(items) {
  const seenT = new Set();
  const seenU = new Set();
  return items.filter((i) => {
    const t = norm(i.title);
    const u = i.url.split('?')[0];
    if (seenT.has(t) || seenU.has(u)) return false;
    seenT.add(t);
    seenU.add(u);
    return true;
  });
}

export function recent(items, hours, now = Date.now()) {
  return items.filter((i) => {
    const t = Date.parse(i.published);
    return Number.isNaN(t) ? true : now - t <= hours * 36e5;
  });
}

/** Validate one AI-classified row against the candidate list; returns a clean item or null. */
export function cleanAi(row, cand) {
  const c = cand[row?.i];
  if (!c) return null;
  const topic = TOPICS.includes(row.topic) ? row.topic : c.topic;
  const impact = typeof row.impact === 'string' ? row.impact.trim().slice(0, 400) : '';
  const importance = Math.min(5, Math.max(1, Math.round(Number(row.importance) || 1)));
  if (!impact) return null;
  return { ...c, topic, impact, importance };
}
