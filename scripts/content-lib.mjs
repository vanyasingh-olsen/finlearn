// Validation for AI-drafted content. Anything malformed is dropped, never repaired.
export const CATS = ['Accounting', 'Ratios', 'Valuation', 'Markets', 'Investment banking', 'Private equity', 'Venture capital', 'Macro', 'Banking and credit', 'Regulation and India', 'Technology and AI', 'Careers and tools'];
export const KINDS = ['Crash', 'Collapse', 'Crisis', 'Deal', 'Fraud', 'Policy'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const slug = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const str = (v, min = 1, max = 2000) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const pairs = (a, min, max) => Array.isArray(a) && a.length >= min && a.length <= max && a.every((p) => Array.isArray(p) && p.length === 2 && str(p[0], 1, 120) && str(p[1], 1, 500));

export function cleanTerm(x, topic) {
  if (!x || !str(x.term, 2, 80) || !str(x.def, 30, 700)) return null;
  return { id: slug(x.term), term: x.term.trim(), cat: CATS.includes(x.cat) ? x.cat : 'Markets', def: x.def.trim(), ex: str(x.ex, 1, 400) ? x.ex.trim() : '', rel: [], ai: true, topic };
}

export function cleanCase(x, topic) {
  if (!x || !str(x.title, 3, 120) || !Number.isInteger(x.year) || x.year < 1500 || x.year > 2100) return null;
  if (!str(x.blurb, 30, 400) || !str(x.cause, 30, 900) || !str(x.broke, 30, 900) || !str(x.lesson, 30, 900)) return null;
  if (!pairs(x.facts, 2, 4) || !pairs(x.timeline, 2, 6)) return null;
  return { id: slug(x.title), year: x.year, kind: KINDS.includes(x.kind) ? x.kind : 'Crisis', title: x.title.trim(), blurb: x.blurb.trim(), facts: x.facts, timeline: x.timeline, cause: x.cause.trim(), broke: x.broke.trim(), lesson: x.lesson.trim(), terms: [], ai: true, topic };
}

export function cleanLesson(x, topic) {
  if (!x || !str(x.title, 3, 120) || !str(x.md, 400, 6000)) return null;
  const quiz = Array.isArray(x.quiz) ? x.quiz.filter((q) => str(q?.q, 10, 300) && Array.isArray(q.opts) && q.opts.length === 4 && q.opts.every((o) => str(o, 1, 200)) && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && str(q.why, 10, 400)) : [];
  if (quiz.length < 3) return null;
  return { id: slug(x.title), title: x.title.trim(), cat: CATS.includes(x.cat) ? x.cat : 'Markets', level: LEVELS.includes(x.level) ? x.level : 'Intermediate', md: x.md.trim(), quiz: quiz.slice(0, 5), ai: true, topic };
}

/** Next n topics whose id is not already present in `have` (a Set of ids or topics). */
export function pickTopics(all, doneTopics, n) {
  const done = new Set(doneTopics);
  return all.filter((t) => !done.has(t)).slice(0, n);
}

/** Merge new items into existing by id; existing wins. Caps list size. */
export function mergeItems(existing, fresh, curatedIds = new Set(), cap = 5000) {
  const seen = new Set([...existing.map((i) => i.id), ...curatedIds]);
  const out = [...existing];
  for (const i of fresh) if (i && !seen.has(i.id)) { seen.add(i.id); out.push(i); }
  return out.slice(0, cap);
}
