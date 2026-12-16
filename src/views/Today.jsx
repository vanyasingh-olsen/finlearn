import { useEffect, useState } from 'preact/hooks';
import { ExternalLink, ArrowRight } from 'lucide-preact';
import { PageHead, Panel } from '../components.jsx';
import { useStore, isDue, streak } from '../lib/store.js';
import { GLOSSARY } from '../content/glossary.js';
import { nextStep } from '../lib/progress.js';
import { ago } from '../lib/util.js';

const STALE_HOURS = 36;

export function Today() {
  const s = useStore();
  const [news, setNews] = useState(null); // null loading, false failed
  const [topic, setTopic] = useState('All');
  useEffect(() => {
    fetch('news.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setNews)
      .catch(() => setNews(false));
  }, []);

  const step = nextStep(s);
  const due = GLOSSARY.filter((t) => s.cards[t.id] && isDue(s.cards[t.id])).length;
  const unseen = GLOSSARY.filter((t) => !s.cards[t.id]).length;
  const items = news?.items || [];
  const topics = ['All', ...new Set(items.map((i) => i.topic))];
  const shown = topic === 'All' ? items : items.filter((i) => i.topic === topic);
  const ageH = news?.generatedAt ? (Date.now() - new Date(news.generatedAt)) / 36e5 : null;

  return (
    <div class="stack">
      <PageHead title="Today" sub="Your next step first, then the news." />

      <div class="grid g3 today-top">
        <Panel title="Next step">
          {step ? (
            <a href={'#' + step.to} class="row sp-between" style="text-decoration:none;color:inherit">
              <span>
                <b style="display:block">{step.label}</b>
                <span class="muted" style="font-size:13px">{step.sub}</span>
              </span>
              <ArrowRight size={18} color="var(--accent-text)" aria-hidden="true" />
            </a>
          ) : (
            <span class="muted">All current levels finished. New levels will appear as content is added.</span>
          )}
        </Panel>
        <Panel title="Flashcards">
          <a href="#/cards" style="text-decoration:none;color:inherit" class="row sp-between">
            <span>
              <b class="num" style="font-size:1.3rem">{due}</b> due
              <span class="muted" style="display:block;font-size:13px">{unseen} new terms to start</span>
            </span>
            <ArrowRight size={18} color="var(--accent-text)" aria-hidden="true" />
          </a>
        </Panel>
        <Panel title="Streak">
          <b class="num" style="font-size:1.3rem">{streak(s.days)}</b> days
          <span class="muted" style="display:block;font-size:13px">Any lesson, quiz, card or build counts.</span>
        </Panel>
      </div>

      <Panel
        title="Finance and AI news"
        flush
        right={news?.generatedAt && <span class="mono" style="text-transform:none;letter-spacing:0">updated {ago(news.generatedAt) === 'now' ? 'just now' : ago(news.generatedAt) + ' ago'}</span>}
      >
        {news === null && <div class="empty">Loading news…</div>}
        {news === false && (
          <div class="empty">
            No news file yet. It is created by the daily job (see Settings, "Daily news"). Lessons and builds work without it.
          </div>
        )}
        {news && ageH > STALE_HOURS && (
          <div class="notice warn" style="margin:12px">
            News is {Math.floor(ageH / 24)} days old. The daily job may have failed: check the Actions tab of your repository.
          </div>
        )}
        {news && (
          <div style="padding:10px 14px;border-bottom:1px solid var(--line)">
            <div class="chips scroll" role="group" aria-label="Filter by topic">
              {topics.map((t) => (
                <button class="chip" aria-pressed={t === topic} onClick={() => setTopic(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        {news && !shown.length && <div class="empty">Nothing in this topic today.</div>}
        <div class="rows">
          {shown.map((n) => (
            <a class="item" href={n.url} target="_blank" rel="noopener noreferrer">
              <div class="news-head">
                <span class="tag">{n.topic}</span>
                <span class="src">{n.source}</span>
                {n.published && <time dateTime={n.published}>{ago(n.published)}</time>}
                <ExternalLink size={12} aria-hidden="true" color="var(--muted)" />
              </div>
              <div class="news-title">{n.title}</div>
              {n.impact ? <div class="news-impact"><b>Impact:</b> {n.impact}</div> : n.summary ? <div class="news-impact">{n.summary}</div> : null}
            </a>
          ))}
        </div>
        {news && <div class="muted" style="padding:10px 14px;font-size:12px">{news.mode === 'ai' ? 'Summaries and impact written by an AI model from the linked sources: check the source before relying on a number.' : 'Headlines only from free RSS feeds. Add a Gemini key to get impact notes.'}</div>}
      </Panel>
    </div>
  );
}
