// Grows the app's content on its own: drafts glossary terms, history cases and lessons with Gemini,
// validates them strictly, and appends to public/content/*.json. Run daily by the workflow.
// Needs GEMINI_API_KEY. Without it, does nothing. Curated content in src/content always wins.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { CATS, KINDS, LEVELS, cleanTerm, cleanCase, cleanLesson, pickTopics, mergeItems } from './content-lib.mjs';

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
const DIR = process.env.CONTENT_DIR || 'public/content';
const N = { glossary: +(process.env.CONTENT_GLOSSARY ?? 24), history: +(process.env.CONTENT_HISTORY ?? 3), lessons: +(process.env.CONTENT_LESSONS ?? 2) };
const topics = JSON.parse(readFileSync(new URL('./topics.json', import.meta.url)));

if (!KEY) { console.log('No GEMINI_API_KEY: skipping content generation'); process.exit(0); }
mkdirSync(DIR, { recursive: true });

const read = (f, d) => (existsSync(`${DIR}/${f}`) ? JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) : d);
const write = (f, v) => writeFileSync(`${DIR}/${f}`, JSON.stringify(v));
const state = read('state.json', { fails: {}, extra: { glossary: [], history: [], lessons: [] } });
state.extra ||= { glossary: [], history: [], lessons: [] };
const lib = {
  glossary: read('glossary.json', { items: [] }),
  history: read('history.json', { items: [] }),
  lessons: read('lessons.json', { items: [] }),
};
const curated = {
  glossary: new Set((await import('../src/content/glossary.js')).GLOSSARY.flatMap((t) => [t.id, t.term.toLowerCase()])),
  history: new Set((await import('../src/content/history.js')).HISTORY.map((h) => h.id)),
  lessons: new Set(),
};

const RULES = `Rules: be accurate and conservative. Only include facts that are widely documented. Never invent numbers, dates, quotes or names; if unsure, leave the number out and describe qualitatively. Plain English for a B.Com graduate heading into investment banking, private equity or venture capital. Where relevant, mention how it works in India. No markdown headings in short fields. Return JSON only.`;

async function ask(prompt) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3 } }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
  const body = await res.json();
  return JSON.parse(body?.candidates?.[0]?.content?.parts?.[0]?.text);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (t) => (state.fails[t] = (state.fails[t] || 0) + 1);
const allTopics = (kind) => [...topics[kind], ...state.extra[kind]];
const todo = (kind, n) => pickTopics(allTopics(kind).filter((t) => (state.fails[t] || 0) < 3), lib[kind].items.map((i) => i.topic), n);

/** When the queue runs low, ask the model for new topic names so the library never runs dry. */
async function refill(kind, label) {
  if (todo(kind, 40).length >= 40) return;
  const known = [...allTopics(kind), ...lib[kind].items.map((i) => i.title || i.term)].map((s) => String(s).toLowerCase());
  try {
    const rows = await ask(`List 40 new, distinct ${label} that a person preparing for careers in investment banking, private equity, venture capital and finance in India would want to know. They must NOT repeat any of these (sample): ${JSON.stringify(known.slice(-250))}. Return a JSON array of short strings (3 to 70 characters each). Real, established topics only.`);
    const have = new Set(known);
    const fresh = (Array.isArray(rows) ? rows : []).filter((t) => typeof t === 'string' && t.trim().length >= 3 && t.trim().length <= 70 && !have.has(t.trim().toLowerCase())).map((t) => t.trim());
    state.extra[kind] = [...new Set([...state.extra[kind], ...fresh])].slice(0, 2000);
    console.log(`${kind}: queue refilled with ${fresh.length} new topics`);
  } catch (e) {
    console.warn(`${kind}: could not refill topics:`, e.message);
  }
}

async function run(kind, clean, batchSize, prompt) {
  const list = todo(kind, N[kind]);
  let added = 0;
  for (let i = 0; i < list.length; i += batchSize) {
    const batch = list.slice(i, i + batchSize);
    try {
      const rows = await ask(prompt(batch));
      const arr = Array.isArray(rows) ? rows : [rows];
      const good = [];
      arr.forEach((r, k) => {
        // each row is matched to its topic by position, with an explicit topic echo when present
        const topic = batch.includes(r?.topic) ? r.topic : batch[k];
        const c = clean(r, topic);
        if (c && topic) good.push(c);
      });
      const before = lib[kind].items.length;
      lib[kind].items = mergeItems(lib[kind].items, good, curated[kind]);
      added += lib[kind].items.length - before;
      const got = new Set(good.map((g) => g.topic));
      batch.forEach((t) => !got.has(t) && fail(t));
    } catch (e) {
      console.warn(`${kind} batch failed:`, e.message);
      batch.forEach(fail);
    }
    await sleep(1500);
  }
  console.log(`${kind}: +${added} (total ${lib[kind].items.length}, remaining ${todo(kind, 100000).length})`);
}

await refill('glossary', 'finance terms and concepts');
await refill('history', 'historical finance events, crashes, frauds, landmark deals and policy turning points (global and Indian)');
await refill('lessons', 'lesson topics (how-to guides, sector primers, techniques, career and interview preparation)');

await run('glossary', cleanTerm, 12, (b) => `You write finance glossary entries. For EACH topic below return one object: {"topic": <exact topic string>, "term": <canonical term>, "cat": one of ${JSON.stringify(CATS)}, "def": <2-3 sentence definition, 30-600 chars>, "ex": <one short worked example with simple numbers, or "">}.
${RULES}
Topics: ${JSON.stringify(b)}
Return a JSON array.`);

await run('history', cleanCase, 1, (b) => `Write a finance history case study for the topic: ${JSON.stringify(b[0])}.
Return one JSON object: {"topic": <exact topic>, "title": string, "year": integer, "kind": one of ${JSON.stringify(KINDS)}, "blurb": <1-2 sentences>, "facts": [[label, value] x 2-4 key documented figures or facts], "timeline": [[date, event] x 3-5], "cause": <what caused it>, "broke": <what broke and who was hurt>, "lesson": <the lesson for an investor or banker>}.
${RULES}`);

await run('lessons', cleanLesson, 1, (b) => `Write a lesson for a learner about: ${JSON.stringify(b[0])}.
Return one JSON object: {"topic": <exact topic>, "title": string, "cat": one of ${JSON.stringify(CATS)}, "level": one of ${JSON.stringify(LEVELS)}, "md": <lesson in markdown, 350-600 words, with ## subheadings, bullet lists and one worked example with numbers>, "quiz": [4 objects {"q": string, "opts": [4 strings], "a": index 0-3 of the correct option, "why": one-sentence explanation}]}.
${RULES}`);

write('glossary.json', lib.glossary);
write('history.json', lib.history);
write('lessons.json', lib.lessons);
write('state.json', state);
