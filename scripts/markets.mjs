// Market snapshot for the strip at the top of the app. Uses Yahoo's public chart endpoint (no key).
// Unofficial: every symbol is best-effort, and the strip simply shows what came back.
export const SYMBOLS = [
  ['^NSEI', 'Nifty 50'], ['^BSESN', 'Sensex'], ['^GSPC', 'S&P 500'], ['^IXIC', 'Nasdaq'], ['^DJI', 'Dow'],
  ['^FTSE', 'FTSE 100'], ['^N225', 'Nikkei'], ['^HSI', 'Hang Seng'], ['^TNX', 'US 10Y yield'],
  ['USDINR=X', 'USD/INR'], ['EURUSD=X', 'EUR/USD'], ['GC=F', 'Gold'], ['CL=F', 'WTI crude'], ['BTC-USD', 'Bitcoin'],
];

/**
 * Reduce a Yahoo chart response to {price, prev}. prev is the previous trading day's close
 * (second-last daily close). meta.chartPreviousClose is the close BEFORE the whole range, not yesterday.
 */
export function parseChart(json) {
  const r = json?.chart?.result?.[0];
  const m = r?.meta;
  const price = m?.regularMarketPrice;
  const closes = (r?.indicators?.quote?.[0]?.close || []).filter(Number.isFinite);
  const prev = closes.length >= 2 ? closes[closes.length - 2] : m?.previousClose;
  if (!Number.isFinite(price) || !Number.isFinite(prev) || prev === 0) return null;
  return { price, prev, currency: m.currency };
}

export async function fetchMarkets(fetchFn = fetch) {
  const out = await Promise.all(
    SYMBOLS.map(async ([sym, name]) => {
      try {
        const res = await fetchFn(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=5d&interval=1d`, {
          headers: { 'user-agent': 'Mozilla/5.0 (compatible; FinLearnBot/1.0)' },
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) return null;
        const p = parseChart(await res.json());
        if (!p) return null;
        return { sym, name, price: p.price, pct: ((p.price - p.prev) / p.prev) * 100 };
      } catch {
        return null;
      }
    }),
  );
  return out.filter(Boolean);
}
