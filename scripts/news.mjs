// Daily news job. Writes public/news.json. Works with no key (headlines only);
// with GEMINI_API_KEY it adds ranking, topic and an impact note per story.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parseFeed, dedupe, recent, cleanAi, TOPICS } from './news-lib.mjs';
import { fetchMarkets } from './markets.mjs';

const OUT = process.env.NEWS_OUT || 'public/news.json';
const feeds = JSON.parse(readFileSync(new URL('./feeds.json', import.meta.url)));
const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
const MAX_STORIES = 40;
const UA = 'Mozilla/5.0 (compatible; FinLearnNewsBot/1.0)';

async function getFeed(f) {
  const ctl = AbortSignal.timeout(15000);
  const res = await fetch(f.url, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml, text/xml, */*' }, signal: ctl });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return parseFeed(await res.text()).slice(0, 15).map((i) => ({ ...i, source: f.name, topic: f.topic }));
}

async function gemini(batch) {
  const list = batch.map((c, i) => `${i}. [${c.source}] ${c.title}${c.snippet ? ' — ' + c.snippet.slice(0, 200) : ''}`).join('\n');
  const prompt = `You are a finance news editor for a learner preparing for careers in investment banking, private equity and venture capital.
From the numbered stories below pick up to 15 that matter most for markets, deals, startups, the economy or AI. Skip celebrity, sports, opinion and duplicates.
For each pick return: i (the number), topic (one of: ${TOPICS.join(', ')}), importance (1-5), impact (one or two plain sentences, max 40 words: who is affected and how, e.g. rates, valuations, deal flow, funding).
Use ONLY facts in the story text. Do not invent numbers. If the text is too thin to say anything about impact, skip the story.
Return a JSON array only.

${list}`;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const body = await res.json();
  const raw = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('Gemini did not return an array');
  return rows.map((r) => cleanAi(r, batch)).filter(Boolean);
}

const [results, markets] = await Promise.all([Promise.allSettled(feeds.map(getFeed)), fetchMarkets()]);
console.log(`markets ${markets.length}`);
const failed = [];
let all = [];
results.forEach((r, i) => (r.status === 'fulfilled' ? (all = all.concat(r.value)) : failed.push(`${feeds[i].name}: ${r.reason?.message}`)));
let cand = dedupe(recent(all, 48));
console.log(`feeds ok ${results.length - failed.length}/${results.length}, candidates ${cand.length}`);
failed.forEach((f) => console.warn('  feed failed ->', f));

if (cand.length < 5) {
  // Do not overwrite a good file with an empty one.
  console.error('Too few stories fetched; keeping previous news.json');
  process.exit(existsSync(OUT) ? 0 : 1);
}

let items;
let mode = 'headlines';
if (KEY) {
  try {
    const picked = [];
    for (let i = 0; i < cand.length && i < 160; i += 50) picked.push(...(await gemini(cand.slice(i, i + 50))));
    if (picked.length >= 5) {
      items = picked.sort((a, b) => b.importance - a.importance).slice(0, MAX_STORIES);
      mode = 'ai';
    } else console.warn('AI returned too few stories; falling back to headlines');
  } catch (e) {
    console.warn('AI step failed, falling back to headlines:', e.message);
  }
}
if (!items) {
  // Round-robin across topics so one feed does not dominate.
  const by = {};
  for (const c of cand) (by[c.topic] ||= []).push(c);
  items = [];
  for (let i = 0; items.length < MAX_STORIES && Object.values(by).some((a) => a[i]); i++) for (const a of Object.values(by)) if (a[i] && items.length < MAX_STORIES) items.push({ ...a[i], summary: a[i].snippet.slice(0, 220) });
}

const clean = items.map(({ title, url, source, topic, published, impact, summary }) => ({ title, url, source, topic, published: Number.isNaN(Date.parse(published)) ? undefined : new Date(published).toISOString(), impact, summary }));
writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), markets, mode, model: mode === 'ai' ? MODEL : null, items: clean }, null, 1));
console.log(`wrote ${clean.length} stories (${mode}) to ${OUT}`);
