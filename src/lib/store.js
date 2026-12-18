import { useEffect, useState } from 'preact/hooks';

const KEY = 'finlearn.v1';
const today = () => new Date().toISOString().slice(0, 10);

const fresh = () => ({
  quiz: {}, // levelId -> best score %
  built: {}, // levelId -> true
  lessons: {}, // lessonId -> true
  cards: {}, // termId -> { box, due, seen }
  portfolio: [], // { id, build, title, summary, data, updated }
  notes: {}, // lessonId -> text
  saved: {}, // news url -> { title, source, topic, at }
  dismissed: {}, // news url -> +time swiped away as read, -time restored (latest wins on sync)
  custom: {}, // id -> own glossary term { id, term, cat, def, ex }
  days: [], // active days, for streak
  theme: 'light',
  updatedAt: 0,
});

let state = load();
const subs = new Set();
const saveListeners = new Set();
let timer;

function load() {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return fresh();
  }
}

export const getState = () => state;
export const onSave = (fn) => (saveListeners.add(fn), () => saveListeners.delete(fn));

function persist() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveListeners.forEach((f) => f(state));
  }, 250);
}

/** Replace state (used by sync merge) without bumping updatedAt. */
export function replace(next) {
  state = { ...fresh(), ...next };
  localStorage.setItem(KEY, JSON.stringify(state));
  subs.forEach((f) => f(state));
}

export function update(fn) {
  const next = structuredClone(state);
  fn(next);
  if (!next.days.includes(today())) next.days = [...next.days, today()].slice(-400);
  next.updatedAt = Date.now();
  state = next;
  subs.forEach((f) => f(state));
  persist();
}

export function useStore() {
  const [s, set] = useState(state);
  useEffect(() => {
    subs.add(set);
    set(state);
    return () => subs.delete(set);
  }, []);
  return s;
}

export function streak(days) {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1); // today not yet counted: don't break
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---- actions ----
export const touch = () => update(() => {});
export const markLesson = (id) => update((s) => void (s.lessons[id] = true));
export const setQuiz = (levelId, pct) => update((s) => void (s.quiz[levelId] = Math.max(s.quiz[levelId] ?? 0, pct)));
export const markBuilt = (levelId) => update((s) => void (s.built[levelId] = true));
export const setNote = (id, text) => update((s) => void (s.notes[id] = text));
export const setTheme = (t) => update((s) => void (s.theme = t));
export function savePortfolio(item) {
  update((s) => {
    const i = s.portfolio.findIndex((p) => p.id === item.id);
    const rec = { ...item, updated: Date.now() };
    if (i >= 0) s.portfolio[i] = rec;
    else s.portfolio.unshift(rec);
  });
}
export const removePortfolio = (id) => update((s) => void (s.portfolio = s.portfolio.filter((p) => p.id !== id)));

// Leitner spaced repetition: 1,2,4,8,16 days
const GAP = [1, 2, 4, 8, 16];
export function review(termId, knew) {
  update((s) => {
    const c = s.cards[termId] || { box: 0 };
    c.box = knew ? Math.min(c.box + 1, GAP.length - 1) : 0;
    const d = new Date();
    d.setDate(d.getDate() + GAP[c.box]);
    c.due = d.toISOString().slice(0, 10);
    c.seen = Date.now();
    s.cards[termId] = c;
  });
}
export const isDue = (c) => !c || !c.due || c.due <= today();

export function toggleSaved(item) {
  update((s) => {
    if (s.saved[item.url]) delete s.saved[item.url];
    else s.saved[item.url] = { title: item.title, source: item.source, topic: item.topic, impact: item.impact, at: Date.now() };
  });
}

/** Mark stories read (hidden from the feed) or bring them back. */
export function setRead(urls, read) {
  update((s) => {
    const t = Date.now();
    for (const u of urls) s.dismissed[u] = read ? t : -t;
    const keep = Object.entries(s.dismissed).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 600);
    s.dismissed = Object.fromEntries(keep);
  });
}

export function addCustomTerm(t) {
  update((s) => {
    const id = 'my-' + (t.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || Date.now());
    s.custom[id] = { id, term: t.term.trim(), cat: t.cat || 'My terms', def: t.def.trim(), ex: (t.ex || '').trim(), rel: [], mine: true };
  });
}
export const removeCustomTerm = (id) => update((s) => void delete s.custom[id]);
