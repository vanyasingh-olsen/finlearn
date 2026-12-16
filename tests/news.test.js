import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFeed, dedupe, recent, cleanAi } from '../scripts/news-lib.mjs';

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel><item><title>Fed holds rates</title><link>https://a.com/1?x=1</link><pubDate>Mon, 01 Jan 2026 10:00:00 GMT</pubDate><description><![CDATA[<p>Rates &amp; more</p>]]></description></item><item><title>No link</title></item></channel></rss>`;
const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Startup raises $5m</title><link rel="alternate" href="https://b.com/2"/><updated>2026-01-01T09:00:00Z</updated><summary>Seed round</summary></entry></feed>`;

test('parses RSS and drops items without a link', () => {
  const r = parseFeed(RSS);
  assert.equal(r.length, 1);
  assert.equal(r[0].title, 'Fed holds rates');
  assert.equal(r[0].snippet, 'Rates & more');
});
test('parses Atom', () => assert.equal(parseFeed(ATOM)[0].url, 'https://b.com/2'));
test('rejects non-feed input', () => assert.throws(() => parseFeed('<html><body>hi</body></html>')));
test('dedupes by title and by url ignoring query', () => {
  const r = dedupe([{ title: 'Fed Holds Rates!', url: 'https://a.com/1?x=1' }, { title: 'fed holds rates', url: 'https://c.com/9' }, { title: 'Other', url: 'https://a.com/1?y=2' }, { title: 'Distinct', url: 'https://d.com' }]);
  assert.deepEqual(r.map((x) => x.title), ['Fed Holds Rates!', 'Distinct']);
});
test('recent keeps undated and drops old', () => {
  const now = Date.parse('2026-01-02T00:00:00Z');
  const r = recent([{ published: '2026-01-01T12:00:00Z' }, { published: '2025-12-20T00:00:00Z' }, { published: '' }], 48, now);
  assert.equal(r.length, 2);
});
test('cleanAi rejects bad index, empty impact; fixes bad topic and importance', () => {
  const cand = [{ title: 't', topic: 'Markets', url: 'https://x.com' }];
  assert.equal(cleanAi({ i: 5, impact: 'x' }, cand), null);
  assert.equal(cleanAi({ i: 0, impact: '' }, cand), null);
  const ok = cleanAi({ i: 0, topic: 'Nonsense', importance: 99, impact: ' Rates up. ' }, cand);
  assert.equal(ok.topic, 'Markets');
  assert.equal(ok.importance, 5);
  assert.equal(ok.impact, 'Rates up.');
});

import { parseChart } from '../scripts/markets.mjs';
test('parseChart extracts price and previous close, rejects junk', () => {
  const ok = parseChart({ chart: { result: [{ meta: { regularMarketPrice: 110, chartPreviousClose: 50, currency: 'INR' }, indicators: { quote: [{ close: [90, 100, 110] }] } }] } });
  assert.deepEqual(ok, { price: 110, prev: 100, currency: 'INR' });
  assert.equal(parseChart({ chart: { result: null } }), null);
  assert.equal(parseChart({ chart: { result: [{ meta: { regularMarketPrice: 5 }, indicators: { quote: [{ close: [0, 0] }] } }] } }), null);
});
