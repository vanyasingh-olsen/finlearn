import { useState, useMemo } from 'preact/hooks';
import { ExternalLink, ArrowRight, Bookmark, BookmarkCheck, RefreshCw, Check, Undo2 } from 'lucide-preact';
import { Panel } from '../components.jsx';
import { Linkify } from '../components/Linkify.jsx';
import { SwipeCard } from '../components/SwipeCard.jsx';
import { useStore, isDue, streak, toggleSaved, setRead } from '../lib/store.js';
import { useContent } from '../lib/content.js';
import { useNews, refreshNews } from '../lib/news.js';
import { nextStep } from '../lib/progress.js';
import { ago } from '../lib/util.js';

const STALE_HOURS = 36;
const dayNo = () => Math.floor((Date.now() + 5.5 * 36e5) / 864e5); // IST day

export function Today() {
  const s = useStore();
  const c = useContent();
  const news = useNews();
  const [topic, setTopic] = useState('All');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(''); // refresh result, read aloud
  const [undo, setUndo] = useState(null); // urls just marked read
  const [showRead, setShowRead] = useState(false);

  const step = nextStep(s);
  const due = c.glossary.filter((t) => s.cards[t.id] && isDue(s.cards[t.id])).length;
  const fresh = c.glossary.filter((t) => !s.cards[t.id]).length;
  const term = c.glossary[dayNo() % c.glossary.length];
  const kase = c.history[dayNo() % c.history.length];
  const saved = Object.entries(s.saved).map(([url, v]) => ({ url, ...v })).sort((a, b) => b.at - a.at);

  const all = news?.items || [];
  const isRead = (u) => (s.dismissed[u] || 0) > 0;
  const items = showRead ? all : all.filter((i) => !isRead(i.url));
  const readCount = all.filter((i) => isRead(i.url)).length;
  const topics = useMemo(() => ['All', ...new Set(items.map((i) => i.topic)), ...(saved.length ? ['Saved'] : [])], [items, saved.length]);
  const tab = topics.includes(topic) ? topic : 'All'; // a topic emptied by swiping falls back to All
  const shown = tab === 'All' ? items : tab === 'Saved' ? saved : items.filter((i) => i.topic === tab);
  const ageH = news?.generatedAt ? (Date.now() - new Date(news.generatedAt)) / 36e5 : null;

  const markRead = (urls) => { setRead(urls, true); setUndo(urls); clearTimeout(markRead.t); markRead.t = setTimeout(() => setUndo(null), 6000); };
  const restore = () => { setRead(undo, false); setUndo(null); };
  const refresh = async () => {
    setBusy(true);
    const before = new Set(all.map((i) => i.url));
    const j = await refreshNews();
    setBusy(false);
    if (!j) return setNote('Could not reach the news. Check your connection and try again.');
    const fresh = (j.items || []).filter((i) => !before.has(i.url) && !isRead(i.url)).length;
    setNote(fresh ? `${fresh} new ${fresh === 1 ? 'story' : 'stories'}.` : 'Nothing newer than what you have. Try again in a few minutes.');
  };

  return (
    <div class="today">
      <section class="feed" aria-label="News">
        <div class="feed-head">
          <h1>Today</h1>
          <button class="ghost sm" onClick={refresh} disabled={busy} aria-label="Refresh news"><RefreshCw size={15} class={busy ? 'spin' : ''} aria-hidden="true" /> {busy ? 'Checking…' : 'Refresh'}</button>
          {news?.generatedAt && <span class="mono muted" style="font-size:12px">{news.mode === 'ai' ? 'AI-summarised' : 'headlines'} · updated {ago(news.generatedAt) === 'now' ? 'just now' : ago(news.generatedAt) + ' ago'}</span>}
        </div>
        {news && (
          <div class="chips scroll" role="group" aria-label="Filter by topic">
            {topics.map((t) => <button class="chip" aria-pressed={t === tab} onClick={() => setTopic(t)}>{t}</button>)}
          </div>
        )}
        <p class="muted" role="status" style="font-size:13px;margin:0 0 8px">{note}</p>
        {news === undefined && <div class="empty">Loading news…</div>}
        {news === null && <div class="panel empty">No news yet. The daily job writes it each morning. Lessons and builds work without it.</div>}
        {news && ageH > STALE_HOURS && <div class="notice warn">News is {Math.floor(ageH / 24)} days old: the daily job may have failed. Check the Actions tab of the repository.</div>}
        {news && !shown.length && (
          <div class="panel empty caught">
            <b>{all.length && !items.length ? "You're all caught up." : 'Nothing here.'}</b>
            <span>Press Refresh to check for new stories{readCount ? ', or bring back the ones you read.' : '.'}</span>
          </div>
        )}
        <div class="stories">
          {shown.map((n) => (
            <SwipeCard class="story" key={n.url} onDismiss={() => markRead([n.url])}>
              <div class="news-head">
                <span class="tag">{n.topic}</span>
                {n.live && <span class="tag live">Live</span>}
                <span class="src">{n.source}</span>
                {n.published && <time dateTime={n.published}>{ago(n.published)}</time>}
              </div>
              <a class="news-title" href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<ExternalLink size={12} aria-hidden="true" /></a>
              {n.impact ? <p class="news-impact"><b>Impact</b> <Linkify text={n.impact} /></p> : n.summary ? <p class="news-impact">{n.summary}</p> : null}
              <button class="ghost sm save" aria-pressed={!!s.saved[n.url]} aria-label={s.saved[n.url] ? 'Remove from saved' : 'Save story'} onClick={() => toggleSaved(n)}>
                {s.saved[n.url] ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
              {tab !== 'Saved' && (isRead(n.url)
                ? <button class="ghost sm done" aria-label="Mark unread" onClick={() => setRead([n.url], false)}><Undo2 size={15} /></button>
                : <button class="ghost sm done" aria-label="Mark read and hide" onClick={() => markRead([n.url])}><Check size={15} /></button>)}
            </SwipeCard>
          ))}
        </div>
        {news && (shown.length > 1 && tab !== 'Saved' && !showRead || readCount > 0) && (
          <div class="feed-foot">
            {shown.length > 1 && tab !== 'Saved' && !showRead && <button class="ghost sm" onClick={() => markRead(shown.map((i) => i.url))}>Mark all {shown.length} read</button>}
            {readCount > 0 && <button class="ghost sm" onClick={() => setShowRead(!showRead)}>{showRead ? 'Hide read' : `Show ${readCount} read`}</button>}
          </div>
        )}
        {undo && (
          <div class="undobar" role="status">
            <span>{undo.length > 1 ? `${undo.length} stories` : 'Story'} marked read</span>
            <button onClick={restore}>Undo</button>
          </div>
        )}
        {news?.mode === 'ai' && <p class="muted" style="font-size:12px">Impact notes are written by an AI model from the headline and snippet. Open the source before relying on a number.</p>}
      </section>

      <aside class="side" aria-label="Your day">
        <Panel title="Your day" flush>
          <div class="rows">
            {step ? (
              <a class="item" href={'#' + step.to}>
                <span class="row sp-between" style="flex-wrap:nowrap"><span><b>{step.label}</b><span class="muted" style="display:block;font-size:13px">{step.sub}</span></span><ArrowRight size={16} color="var(--accent-text)" aria-hidden="true" /></span>
              </a>
            ) : <div class="item muted">All current levels finished.</div>}
            <a class="item" href="#/cards">
              <span class="row sp-between" style="flex-wrap:nowrap"><span><b>{due} flashcards due</b><span class="muted" style="display:block;font-size:13px">{fresh} new terms waiting</span></span><ArrowRight size={16} color="var(--accent-text)" aria-hidden="true" /></span>
            </a>
            <div class="item"><b class="num">{streak(s.days)}</b> day streak <span class="muted" style="font-size:13px">· any lesson, quiz, card or build counts</span></div>
          </div>
        </Panel>
        {term && (
          <Panel title="Term of the day" flush>
            <a class="item" href={`#/glossary/${term.id}`}>
              <b>{term.term}</b> {term.ai && <span class="tag">AI-drafted</span>}
              <span class="news-impact" style="display:block">{term.def.length > 170 ? term.def.slice(0, 167) + '…' : term.def}</span>
            </a>
          </Panel>
        )}
        {kase && (
          <Panel title="From history" flush>
            <a class="item" href={`#/history/${kase.id}`}>
              <b class="mono" style="color:var(--accent-text)">{kase.year}</b> <b>{kase.title}</b> {kase.ai && <span class="tag">AI-drafted</span>}
              <span class="news-impact" style="display:block">{kase.blurb}</span>
            </a>
          </Panel>
        )}
      </aside>
    </div>
  );
}
