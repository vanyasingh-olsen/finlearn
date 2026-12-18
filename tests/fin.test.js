import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dcf, irr, lbo, priceRound, pv, wacc, cagr, median, quantile, mergeState } from '../src/lib/fin.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} !~ ${b}`);

test('pv discounts end-of-year flows', () => close(pv([110], 0.1), 100));

test('dcf with Gordon growth matches hand calc', () => {
  // FCF 100 for 1 year, WACC 10%, g 0: TV = 100*1/0.1 = 1000. PV = 100/1.1 + 1000/1.1
  const r = dcf({ fcf: [100], wacc: 0.1, g: 0, netDebt: 100, shares: 10 });
  close(r.ev, 1100 / 1.1);
  close(r.equity, 1000 - 100);
  close(r.perShare, 90);
});

test('dcf rejects wacc <= g', () => assert.ok(dcf({ fcf: [1], wacc: 0.03, g: 0.03 }).error));

test('dcf exit multiple path', () => {
  const r = dcf({ fcf: [0, 0], wacc: 0.1, g: 0, exitMultiple: 10, finalEbitda: 121 });
  close(r.ev, 1210 / 1.21);
});

test('irr of 2x in 5 years is about 14.87%', () => close(irr([-100, 0, 0, 0, 0, 200]), 2 ** 0.2 - 1, 1e-6));
test('irr returns NaN with no sign change', () => assert.ok(Number.isNaN(irr([100, 100]))));

test('wacc weights', () => close(wacc({ equity: 60, debt: 40, costEquity: 0.1, costDebt: 0.05, tax: 0.25 }), 0.6 * 0.1 + 0.4 * 0.05 * 0.75));
test('cagr', () => close(cagr(100, 200, 5), 2 ** 0.2 - 1));
test('median & quantile', () => { assert.equal(median([3, 1, 2]), 2); assert.equal(median([1, 2, 3, 4]), 2.5); close(quantile([1, 2, 3, 4, 5], 0.25), 2); });

test('lbo: no growth, full sweep, hand check', () => {
  // EBITDA 100, buy 10x = 1000, 5x debt = 500, equity 500. rate 0, tax 0, conv 0.5, 2 years, no growth, exit 10x.
  const r = lbo({ ebitda: 100, entryMult: 10, leverage: 5, rate: 0, growth: 0, fcfConv: 0.5, tax: 0, years: 2, exitMult: 10 });
  close(r.equityIn, 500);
  close(r.rows[1].debt, 400);
  close(r.equityOut, 1000 - 400);
  close(r.moic, 1.2);
});
test('lbo rejects debt >= price', () => assert.ok(lbo({ ebitda: 100, entryMult: 5, leverage: 5, rate: 0.1, growth: 0, fcfConv: 0.5, tax: 0.25, years: 5, exitMult: 5 }).error));
test('lbo surplus cash builds once debt repaid', () => {
  const r = lbo({ ebitda: 100, entryMult: 10, leverage: 0.5, rate: 0, growth: 0, fcfConv: 1, tax: 0, years: 2, exitMult: 10 });
  close(r.rows[1].debt, 0);
  close(r.equityOut, 1000 + 150); // cash: 200 FCF total - 50 debt
});

test('priceRound: simple $1M on $4M pre = 20% to investor, no pool', () => {
  const r = priceRound([{ name: 'Founders', shares: 1000 }], { name: 'Seed', pre: 4_000_000, invest: 1_000_000 });
  close(r.price, 4000);
  close(r.holders[1].shares / r.total, 0.2);
  close(r.post, 5_000_000);
});
test('priceRound: pool top-up hits target post-money share', () => {
  const r = priceRound([{ name: 'Founders', shares: 1000 }], { name: 'Seed', pre: 4_000_000, invest: 1_000_000, poolPct: 0.1 });
  const pool = r.holders.find((h) => h.name === 'Option pool');
  close(pool.shares / r.total, 0.1, 1e-9);
  close(r.holders.find((h) => h.name === 'Seed').shares / r.total, 0.2, 1e-9);
});

test('mergeState keeps best quiz score, union of built, newest portfolio item', () => {
  const a = { quiz: { l1: 60 }, built: { l1: 1 }, portfolio: [{ id: 'x', updated: 1, t: 'old' }], days: ['2026-01-01'], updatedAt: 5 };
  const b = { quiz: { l1: 90, l2: 70 }, built: { l2: 1 }, portfolio: [{ id: 'x', updated: 2, t: 'new' }], days: ['2026-01-02'], updatedAt: 9 };
  const m = mergeState(a, b);
  assert.deepEqual(m.quiz, { l1: 90, l2: 70 });
  assert.deepEqual(Object.keys(m.built).sort(), ['l1', 'l2']);
  assert.equal(m.portfolio[0].t, 'new');
  assert.equal(m.days.length, 2);
  assert.equal(m.updatedAt, 9);
});

import { merger, fund, saas } from '../src/lib/fin.js';

test('merger: all-stock, no synergies, hand check', () => {
  // acquirer NI 100 on 100 shares at 20 (EPS 1, P/E 20). target NI 20, buy equity for 200 (P/E 10) in stock.
  const r = merger({ acqNi: 100, acqShares: 100, acqPrice: 20, tgtNi: 20, tgtShares: 10, offerPrice: 20, cashPct: 0, rate: 0.1, tax: 0.25, synergies: 0 });
  close(r.newShares, 10);
  close(r.eps1, 120 / 110);
  assert.ok(r.accretion > 0); // target P/E 10 < acquirer P/E 20
});
test('merger: all-cash adds after-tax interest and no shares', () => {
  const r = merger({ acqNi: 100, acqShares: 100, acqPrice: 20, tgtNi: 20, tgtShares: 10, offerPrice: 20, cashPct: 1, rate: 0.1, tax: 0.25, synergies: 0 });
  close(r.newShares, 0);
  close(r.interest, 200 * 0.1 * 0.75);
  close(r.pfNi, 120 - 15);
});
test('merger: breakeven synergies give zero accretion', () => {
  const p = { acqNi: 100, acqShares: 100, acqPrice: 10, tgtNi: 5, tgtShares: 10, offerPrice: 30, cashPct: 0.5, rate: 0.1, tax: 0.25 };
  const base = merger({ ...p, synergies: 0 });
  const r = merger({ ...p, synergies: base.breakevenSynergies });
  close(r.accretion, 0, 1e-9);
});

test('fund: 100 fund, 2% fee 10y, 20% carry: hand check', () => {
  const r = fund({ size: 100, feePct: 0.02, years: 10, carryPct: 0.2, deployYears: 4, exitYear: 8, buckets: [{ share: 1, moic: 2 }] });
  close(r.fees, 20);
  close(r.invested, 80);
  close(r.gross, 160);
  close(r.carry, 12); // (160 - 100) * 20%
  close(r.net, 148);
  close(r.tvpi, 1.48);
});
test('fund: no carry on a loss', () => assert.equal(fund({ size: 100, feePct: 0.02, years: 10, carryPct: 0.2, deployYears: 4, exitYear: 8, buckets: [{ share: 1, moic: 1 }] }).carry, 0));

test('saas: churn and expansion offset; new MRR adds each month', () => {
  const r = saas({ mrr0: 100, newCustomers: 1, arpa: 10, expansion: 0.01, churn: 0.01, months: 12, spend: 20, gm: 0.8, otherCosts: 10, cash0: 1000 });
  close(r.rows[11].mrr, 100 + 12 * 10);
  close(r.nrr, 1);
  close(r.cac, 20);
  close(r.payback, 20 / 8);
  close(r.ltv, 8 / 0.01);
});

test('irr copes with a negative flow after the payoff', () => {
  const r = irr([0, -10, -10, 0, 60, -2]);
  assert.ok(Number.isFinite(r));
});
test('irr of 2x in 5 years still right after the scan change', () => close(irr([-100, 0, 0, 0, 0, 200]), 2 ** 0.2 - 1, 1e-6));

test('mergeState: newest read/restore wins per story', () => {
  const a = { dismissed: { x: 100, y: -300 } };
  const b = { dismissed: { x: -200, y: 250, z: 50 } };
  const m = mergeState(a, b);
  assert.equal(m.dismissed.x, -200);
  assert.equal(m.dismissed.y, -300);
  assert.equal(m.dismissed.z, 50);
});
