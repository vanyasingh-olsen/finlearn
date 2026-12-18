// Pure finance maths. No DOM, no state: unit-tested in tests/fin.test.js.

export const sum = (a) => a.reduce((s, x) => s + x, 0);

export function median(a) {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export const mean = (a) => (a.length ? sum(a) / a.length : NaN);

export function quantile(a, q) {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export const cagr = (start, end, years) => (start > 0 && end > 0 && years > 0 ? (end / start) ** (1 / years) - 1 : NaN);

/** CAPM cost of equity. */
export const capm = (rf, beta, erp) => rf + beta * erp;

/** WACC. Weights come from market values of equity and debt. */
export function wacc({ equity, debt, costEquity, costDebt, tax }) {
  const v = equity + debt;
  if (v <= 0) return NaN;
  return (equity / v) * costEquity + (debt / v) * costDebt * (1 - tax);
}

/** PV of flows at t = 1..n (end of year). */
export const pv = (flows, r) => flows.reduce((s, f, i) => s + f / (1 + r) ** (i + 1), 0);

/**
 * DCF. fcf: unlevered free cash flows for years 1..n.
 * Terminal value by Gordon growth (g) unless exitMultiple + finalEbitda are given.
 */
export function dcf({ fcf, wacc: r, g, netDebt = 0, shares = 1, exitMultiple, finalEbitda }) {
  const n = fcf.length;
  const useMultiple = exitMultiple != null && finalEbitda != null;
  if (!useMultiple && !(r > g)) return { error: 'WACC must be greater than terminal growth' };
  const pvFlows = pv(fcf, r);
  const tv = useMultiple ? finalEbitda * exitMultiple : (fcf[n - 1] * (1 + g)) / (r - g);
  const pvTv = tv / (1 + r) ** n;
  const ev = pvFlows + pvTv;
  const equity = ev - netDebt;
  return { pvFlows, tv, pvTv, ev, equity, perShare: equity / shares, tvShare: pvTv / ev };
}

/** IRR of flows where flows[0] is at t = 0. Scans for the first sign change, then bisects. NaN if none. */
export function irr(flows) {
  const f = (r) => flows.reduce((s, x, i) => s + x / (1 + r) ** i, 0);
  let lo = -0.9;
  let flo = f(lo);
  let hi;
  for (let r = -0.89; r <= 10; r += 0.01) {
    const fr = f(r);
    if (flo === 0) return lo;
    if (flo * fr < 0) { hi = r; break; }
    lo = r;
    flo = fr;
  }
  if (hi === undefined) return NaN;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (f(lo) * f(mid) <= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Simple LBO. Cash flow after interest sweeps debt; surplus cash builds once debt is gone.
 * fcfConv = pre-interest cash flow as a share of EBITDA (after tax on EBIT, capex, working capital).
 * Interest tax shield is taken at `tax`. Fees and minimum cash are ignored.
 */
export function lbo({ ebitda, entryMult, leverage, rate, growth, fcfConv, tax, years, exitMult }) {
  const ev = ebitda * entryMult;
  let debt = ebitda * leverage;
  const equityIn = ev - debt;
  if (equityIn <= 0) return { error: 'Debt is at or above the purchase price' };
  let cash = 0;
  let e = ebitda;
  const rows = [];
  for (let y = 1; y <= years; y++) {
    e *= 1 + growth;
    const interest = debt * rate;
    const fcf = e * fcfConv - interest * (1 - tax);
    const paydown = Math.min(Math.max(fcf, 0), debt);
    debt -= paydown;
    cash += Math.max(fcf, 0) - paydown;
    rows.push({ year: y, ebitda: e, interest, fcf, debt, cash });
  }
  const exitEv = e * exitMult;
  const equityOut = exitEv - debt + cash;
  const moic = equityOut / equityIn;
  const flows = [-equityIn, ...Array(years - 1).fill(0), equityOut];
  return { ev, equityIn, rows, exitEv, equityOut, moic, irr: irr(flows) };
}

/**
 * Cap table across priced rounds.
 * holders: [{name, shares}] (existing, includes any pool as name 'Option pool')
 * round: {name, pre, invest, poolPct} poolPct = target pool share of post-money fully diluted (0 = no top-up).
 */
export function priceRound(holders, { name, pre, invest, poolPct = 0 }) {
  const existing = sum(holders.map((h) => h.shares));
  const pool = holders.find((h) => h.name === 'Option pool')?.shares ?? 0;
  const k = 1 + invest / pre;
  let newPool = 0;
  if (poolPct > 0) {
    if (poolPct * k >= 1) return { error: 'Pool target too large' };
    newPool = Math.max(0, (poolPct * k * existing - pool) / (1 - poolPct * k));
  }
  const price = pre / (existing + newPool);
  const newShares = invest / price;
  const next = holders.map((h) => ({ ...h }));
  if (newPool > 0) {
    const p = next.find((h) => h.name === 'Option pool');
    if (p) p.shares += newPool;
    else next.push({ name: 'Option pool', shares: newPool });
  }
  next.push({ name, shares: newShares });
  const total = sum(next.map((h) => h.shares));
  return { holders: next, price, post: price * total, total };
}

/** Merge two saved states (phone and laptop). Unions and maxima: never loses finished work. */
export function mergeState(a, b) {
  const out = structuredClone(a);
  const maxMap = (x = {}, y = {}) => {
    const r = { ...x };
    for (const k in y) r[k] = Math.max(r[k] ?? 0, y[k]);
    return r;
  };
  const orMap = (x = {}, y = {}) => ({ ...x, ...y });
  out.quiz = maxMap(a.quiz, b.quiz);
  out.built = orMap(a.built, b.built);
  out.lessons = orMap(a.lessons, b.lessons);
  out.days = Array.from(new Set([...(a.days || []), ...(b.days || [])])).sort();
  out.cards = { ...(b.cards || {}), ...(a.cards || {}) };
  for (const k in b.cards || {}) {
    if ((a.cards || {})[k] && b.cards[k].seen > a.cards[k].seen) out.cards[k] = b.cards[k];
  }
  const byId = new Map();
  for (const p of [...(b.portfolio || []), ...(a.portfolio || [])]) {
    const old = byId.get(p.id);
    if (!old || (p.updated || 0) > (old.updated || 0)) byId.set(p.id, p);
  }
  out.portfolio = [...byId.values()].sort((x, y) => (y.updated || 0) - (x.updated || 0));
  out.notes = { ...(b.notes || {}), ...(a.notes || {}) };
  out.saved = { ...(b.saved || {}), ...(a.saved || {}) };
  out.custom = { ...(b.custom || {}), ...(a.custom || {}) };
  out.dismissed = { ...(b.dismissed || {}) };
  for (const k in a.dismissed || {}) {
    if (!(k in out.dismissed) || Math.abs(a.dismissed[k]) >= Math.abs(out.dismissed[k])) out.dismissed[k] = a.dismissed[k];
  }
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

/**
 * Merger model: pro forma EPS for the acquirer after buying a target with a mix of new debt and new shares.
 * All amounts in the same currency unit. rate is the pre-tax interest rate on new debt.
 */
export function merger({ acqNi, acqShares, acqPrice, tgtNi, tgtShares, offerPrice, cashPct, rate, tax, synergies }) {
  const price = offerPrice * tgtShares;
  const cash = price * cashPct;
  const stock = price - cash;
  const newShares = stock / acqPrice;
  const interest = cash * rate * (1 - tax);
  const synAt = synergies * (1 - tax);
  const pfNi = acqNi + tgtNi + synAt - interest;
  const pfShares = acqShares + newShares;
  const eps0 = acqNi / acqShares;
  const eps1 = pfNi / pfShares;
  // pre-tax synergies at which pro forma EPS equals standalone EPS
  const be = ((eps0 * pfShares - (acqNi + tgtNi - interest)) / (1 - tax));
  return { price, cash, stock, newShares, interest, pfNi, pfShares, eps0, eps1, accretion: eps1 / eps0 - 1, breakevenSynergies: be };
}

/**
 * Venture fund model. Fees are charged on committed capital each year and come out of the fund,
 * the rest is invested evenly over `deployYears`, and everything is returned at `exitYear`.
 * Carry applies to profit after LPs get back all contributed capital (no hurdle: simplification).
 * buckets: [{share, moic}] where share is the fraction of invested capital.
 */
export function fund({ size, feePct, years, carryPct, deployYears, exitYear, buckets }) {
  const fees = size * feePct * years;
  const invested = Math.max(size - fees, 0);
  const gross = buckets.reduce((s, b) => s + invested * b.share * b.moic, 0);
  const profit = gross - size;
  const carry = Math.max(profit, 0) * carryPct;
  const net = gross - carry;
  const flows = Array(Math.max(exitYear, years, deployYears) + 1).fill(0);
  for (let y = 1; y <= years; y++) flows[y] -= size * feePct;
  for (let y = 1; y <= deployYears; y++) flows[y] -= invested / deployYears;
  flows[exitYear] += net;
  return { fees, invested, gross, carry, net, grossMoic: invested ? gross / invested : NaN, tvpi: net / size, irr: irr(flows), flows };
}

/** Monthly SaaS simulation. All money in one currency unit; rates are monthly fractions. */
export function saas({ mrr0, newCustomers, arpa, expansion, churn, months, spend, gm, otherCosts, cash0 }) {
  const rows = [];
  let mrr = mrr0;
  let cash = cash0;
  for (let m = 1; m <= months; m++) {
    mrr = mrr * (1 + expansion - churn) + newCustomers * arpa;
    const profit = mrr * gm - spend - otherCosts;
    cash += profit;
    rows.push({ m, mrr, arr: mrr * 12, profit, cash });
  }
  const last = rows[rows.length - 1];
  const yearAgo = months > 12 ? rows[months - 13].mrr : months === 12 ? mrr0 : NaN;
  const growth = yearAgo > 0 ? last.mrr / yearAgo - 1 : NaN;
  const cac = newCustomers ? spend / newCustomers : NaN;
  const payback = cac / (arpa * gm);
  const ltv = churn > 0 ? (arpa * gm) / churn : Infinity;
  const nrr = (1 + expansion - churn) ** 12;
  const burn = -last.profit;
  const net12 = months >= 12 ? (last.mrr - (months > 12 ? rows[months - 13].mrr : mrr0)) * 12 : NaN;
  const margin = last.profit / last.mrr;
  return { rows, arr: last.arr, growth, cac, payback, ltv, ltvCac: ltv / cac, nrr, burn, runway: burn > 0 ? last.cash / burn : Infinity, burnMultiple: net12 > 0 && burn > 0 ? (burn * 12) / net12 : NaN, ruleOf40: Number.isFinite(growth) ? growth + margin : NaN, margin };
}
