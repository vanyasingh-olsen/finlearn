import { useNews } from '../lib/news.js';

const fmt = (m) => (m.price >= 1000 ? m.price.toLocaleString('en-IN', { maximumFractionDigits: 0 }) : m.price.toFixed(m.price < 10 ? 3 : 2));

/** Market snapshot row. Shows only what the daily job fetched; hides itself if there is nothing. */
export function Strip() {
  const news = useNews();
  const m = news?.markets;
  if (!m?.length) return null;
  const age = news.generatedAt ? Math.floor((Date.now() - new Date(news.generatedAt)) / 36e5) : null;
  return (
    <div class="strip" role="region" aria-label="Market snapshot">
      <div class="strip-in">
        {m.map((x) => (
          <span class="tick" key={x.sym}>
            <span class="nm">{x.name}</span>
            <span class="px">{fmt(x)}</span>
            <span class={'chg ' + (x.pct >= 0 ? 'up' : 'down')}>{x.pct >= 0 ? '▲' : '▼'} {Math.abs(x.pct).toFixed(2)}%</span>
          </span>
        ))}
        {age != null && <span class="tick muted" title="Prices are a daily snapshot, not live">snapshot {age < 1 ? 'now' : age + 'h ago'}</span>}
      </div>
    </div>
  );
}
