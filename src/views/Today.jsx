import { useState, useMemo } from 'preact/hooks';
import { ExternalLink, ArrowRight, Bookmark, BookmarkCheck } from 'lucide-preact';
import { Panel } from '../components.jsx';
import { Linkify } from '../components/Linkify.jsx';
import { useStore, isDue, streak, toggleSaved } from '../lib/store.js';
import { useContent } from '../lib/content.js';
import { useNews } from '../lib/news.js';
import { nextStep } from '../lib/progress.js';
import { ago } from '../lib/util.js';

const STALE_HOURS = 36;
const dayNo = () => Math.floor((Date.now() + 5.5 * 36e5) / 864e5); // IST day

export function Today() {
  const s = useStore();
  const c = useContent();
  const news = useNews();
  const [topic, setTopic] = useState('All');

  const step = nextStep(s);
  const due = c.glossary.filter((t) => s.cards[t.id] && isDue(s.cards[t.id])).length;
  const fresh = c.glossary.filter((t) => !s.cards[t.id]).length;
  const term = c.glossary[dayNo() % c.glossary.length];
  const kase = c.history[dayNo() % c.history.length];
  const saved = Object.entries(s.saved).map(([url, v]) => ({ url, ...v })).sort((a, b) => b.at - a.at);

  const items = news?.items || [];
  const topics = useMemo(() => ['All', ...new Set(items.map((i) => i.topic)), ...(saved.length ? ['Saved'] : [])], [items, saved.length]);
  const shown = topic === 'All' ? items : topic === 'Saved' ? saved : items.filter((i) => i.topic === topic);
  const ageH = news?.generatedAt ? (Date.now() - new Date(news.generatedAt)) / 36e5 : null;

  return (
    <div class="today">
      <section class="feed" aria-label="News">
        <div class="feed-head">
          <h1>Today</h1>
          {news?.generatedAt && <span class="mono muted" style="font-size:12px">{news.mode === 'ai' ? 'AI-summarised' : 'headlines'} · updated {ago(news.generatedAt) === 'now' ? 'just now' : ago(news.generatedAt) + ' ago'}</span>}
        </div>
        {news && (
          <div class="chips scroll" role="group" aria-label="Filter by topic">
            {topics.map((t) => <button class="chip" aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>)}
          </div>
        )}
        {news === undefined && <div class="empty">Loading news…</div>}
        {news === null && <div class="panel empty">No news yet. The daily job writes it each morning. Lessons and builds work without it.</div>}
        {news && ageH > STALE_HOURS && <div class="notice warn">News is {Math.floor(ageH / 24)} days old: the daily job may have failed. Check the Actions tab of the repository.</div>}
        {news && !shown.length && <div class="empty">Nothing here.</div>}
        <div class="stories">
          {shown.map((n) => (
            <article class="story" key={n.url}>
              <div class="news-head">
                <span class="tag">{n.topic}</span>
                <span class="src">{n.source}</span>
                {n.published && <time dateTime={n.published}>{ago(n.published)}</time>}
              </div>
              <a class="news-title" href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<ExternalLink size={12} aria-hidden="true" /></a>
              {n.impact ? <p class="news-impact"><b>Impact</b> <Linkify text={n.impact} /></p> : n.summary ? <p class="news-impact">{n.summary}</p> : null}
              <button class="ghost sm save" aria-pressed={!!s.saved[n.url]} aria-label={s.saved[n.url] ? 'Remove from saved' : 'Save story'} onClick={() => toggleSaved(n)}>
                {s.saved[n.url] ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
            </article>
          ))}
        </div>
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
