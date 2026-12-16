// Lessons are markdown. [[term-id]] becomes a link to the glossary.
// Unlock rule: quiz >= 70% unlocks the build; finishing the build opens the next level in the track.
import { MORE } from './levels-more.js';

export const PASS = 70;

export const TRACKS = [
  {
    id: 'core',
    name: 'Core finance',
    blurb: 'Statements, valuation and deals. The base for banking and PE.',
    levels: [
      {
        id: 'c1',
        title: 'Read a company',
        blurb: 'Three statements and the ratios that summarise them.',
        build: 'ratios',
        lessons: [
          {
            id: 'c1-l1',
            title: 'The three statements',
            md: `Every company is described by three linked statements. Learn how they connect and you can read any annual report.

## The statements
- **[[income-statement]]**: [[revenue]] down to [[net-income]] over a period.
- **[[balance-sheet]]**: what the firm owns and owes on one date. Assets = liabilities + equity.
- **[[cash-flow-statement]]**: cash in and out, split into operating, investing and financing.

## How they link
1. Net income from the income statement increases retained earnings (equity) on the balance sheet.
2. The cash flow statement starts with net income, adds back non-cash costs such as [[depreciation]], and adjusts for [[working-capital]].
3. The ending cash on the cash flow statement is the cash line on the balance sheet.

## Why profit is not cash
Because of [[accrual]] accounting, a firm can book revenue today and be paid in 60 days. It can show a profit and still run out of cash if customers pay late or inventory piles up.

## Worked example
Revenue 1,000. Costs including depreciation 900 (depreciation 50). Net income, ignoring tax, is 100. Receivables rose by 80. Operating cash flow is about 100 + 50 − 80 = 70, less than profit.

> Habit to build: when you open a report, read the cash flow statement first. It is harder to flatter than profit.`,
          },
          {
            id: 'c1-l2',
            title: 'Ratios that matter',
            md: `Ratios turn statements into comparable numbers. Group them by the question they answer.

## Profitability
- Gross margin = gross profit / revenue
- EBITDA margin = [[ebitda]] / revenue
- Net margin = net income / revenue
- [[roe]] = net income / equity. [[roic]] = after-tax operating profit / (debt + equity)

## Liquidity and solvency
- [[current-ratio]] = current assets / current liabilities
- Net debt / EBITDA = [[net-debt]] over EBITDA. Banks often get uneasy above about 4x.
- [[interest-coverage]] = EBIT / interest expense

## Efficiency
- Receivable days = receivables / revenue × 365
- Inventory days = inventory / COGS × 365
- Payable days = payables / COGS × 365

## Use them well
Compare a ratio to the same company over time and to peers in the same industry. A 5% net margin is fine for a supermarket and alarming for software.

## Example
Net income 15, equity 100: ROE is 15%. If equity is mostly funded by debt, ROE can look high while the firm is fragile. Check [[leverage]] next to it.`,
          },
        ],
        quiz: [
          { q: 'Which statement shows what a company owns and owes on a single date?', opts: ['Income statement', 'Balance sheet', 'Cash flow statement', 'Statement of margins'], a: 1, why: 'The balance sheet is a snapshot at a date. The other two cover a period.' },
          { q: 'A firm reports a profit but its cash falls. Which is the most likely cause?', opts: ['Depreciation fell', 'Receivables and inventory rose', 'Revenue was zero', 'Its tax rate is high'], a: 1, why: 'Growth in receivables and inventory uses cash that profit does not show.' },
          { q: 'Revenue 200, COGS 120. What is gross margin?', opts: ['20%', '30%', '40%', '60%'], a: 2, why: '(200 − 120) / 200 = 40%.' },
          { q: 'Net debt is…', opts: ['Total debt plus cash', 'Total debt minus cash', 'Debt divided by equity', 'Interest expense'], a: 1, why: 'Net debt = debt − cash.' },
          { q: 'Which ratio tells you if profit covers interest payments?', opts: ['Current ratio', 'ROE', 'Interest coverage', 'Inventory days'], a: 2, why: 'Interest coverage = EBIT / interest.' },
        ],
      },
      {
        id: 'c2',
        title: 'Value a business: DCF',
        blurb: 'Time value, WACC and discounted cash flow.',
        build: 'dcf',
        lessons: [
          {
            id: 'c2-l1',
            title: 'Time value and the discount rate',
            md: `A rupee today beats a rupee next year because you can invest it. That idea, the [[time-value]] of money, underlies every valuation.

## Present value
PV = future cash / (1 + r)^t. At 10%, 110 in one year is worth 100 today. [[npv]] adds the PVs and subtracts the cost. [[irr]] is the rate at which NPV is zero.

## Where the rate comes from
- Cost of equity from [[capm]]: risk-free rate + [[beta]] × equity risk premium.
- Cost of debt: the interest rate the firm pays, lowered by tax because interest is deductible.
- [[wacc]] blends the two by their share of the capital structure.

## Example
Equity 600 at 10%, debt 400 at 5%, tax 25%.
WACC = 0.6 × 10% + 0.4 × 5% × (1 − 0.25) = 6% + 1.5% = 7.5%.

## Rules of thumb
- Riskier cash flows get a higher rate.
- When central banks raise rates, discount rates rise and valuations fall, most for growth firms whose cash comes far in the future.`,
          },
          {
            id: 'c2-l2',
            title: 'Building a DCF',
            md: `A [[dcf]] values a business as the present value of the cash it will produce.

## Steps
1. Forecast revenue, margins and reinvestment for 5 to 10 years.
2. Compute unlevered [[fcf]] = EBIT × (1 − tax) + D&A − [[capex]] − increase in working capital.
3. Choose [[wacc]].
4. Add a [[terminal-value]] for everything after the forecast.
5. Discount all of it to today. The sum is [[ev]].
6. Subtract [[net-debt]] to get equity value, then divide by diluted shares for a per-share value.

## Terminal value
Gordon growth: TV = FCF × (1 + g) / (WACC − g). Growth g should stay at or below long-run GDP growth. The alternative applies an exit multiple to final-year EBITDA.

## Check your work
- Terminal value is often 60 to 80% of the total. If it is 95%, the forecast period is too short or the growth too high.
- If WACC is within 1 point of g, the answer explodes. Never let that go unnoticed.
- Always show a [[sensitivity]] table of WACC against g.

## A caution
A DCF gives precision, not truth. A 1-point change in WACC can move value 15%. Use it with [[comps]] to see whether the answer is sensible.`,
          },
        ],
        quiz: [
          { q: 'At a 10% discount rate, what is 121 received in two years worth today?', opts: ['100', '110', '105', '121'], a: 0, why: '121 / 1.1² = 100.' },
          { q: 'Why is the cost of debt multiplied by (1 − tax) in WACC?', opts: ['Debt is riskier', 'Interest is tax-deductible', 'Equity holders pay the tax', 'It is a convention with no reason'], a: 1, why: 'Interest reduces taxable profit, so the effective cost is lower.' },
          { q: 'Terminal growth must be…', opts: ['Above WACC', 'Equal to WACC', 'Below WACC and modest', 'Always zero'], a: 2, why: 'If g ≥ WACC the formula breaks and gives nonsense.' },
          { q: 'To go from enterprise value to equity value you…', opts: ['Add net debt', 'Subtract net debt', 'Multiply by shares', 'Add capex'], a: 1, why: 'Equity value = EV − net debt.' },
          { q: 'Interest rates rise sharply. What usually happens to DCF values, all else equal?', opts: ['They rise', 'They fall', 'No change', 'Only debt-free firms are affected'], a: 1, why: 'Higher discount rates reduce present values.' },
        ],
      },
      {
        id: 'c3',
        title: 'Value with multiples',
        blurb: 'Comparable companies and precedent deals.',
        build: 'comps',
        lessons: [
          {
            id: 'c3-l1',
            title: 'Trading comps',
            md: `Instead of forecasting cash, value a company by what the market pays for similar ones. This is [[comps]].

## Steps
1. Pick 5 to 10 peers: same sector, similar size, growth and margins, same region where possible.
2. Gather each peer's [[ev]] and metrics: revenue, [[ebitda]], [[eps]].
3. Compute [[multiples]]: EV/Revenue, [[ev-ebitda]], [[pe]].
4. Take the median (it resists outliers). Look at the 25th and 75th percentile for a range.
5. Apply the median multiple to your target's metric.

## Match the multiple to the metric
- EV multiples go with metrics before interest (revenue, EBITDA).
- Equity multiples (P/E) go with metrics after interest (net income, EPS).
- Early-stage firms with no profit use EV/Revenue.

## Example
Peers' EV/EBITDA median is 9.0x. Target EBITDA is 120. EV ≈ 1,080. Subtract net debt 200: equity ≈ 880.

## Pitfalls
- A peer set with one huge outlier. Use the median, and ask why.
- Mixing calendar and fiscal years. Calendarise.
- Counting one-off items in EBITDA. Adjust them out.`,
          },
          {
            id: 'c3-l2',
            title: 'Precedent transactions',
            md: `[[precedent]] look at what buyers paid in past acquisitions of similar companies.

## Why it differs from trading comps
A buyer takes control, so it pays a [[control-premium]], typically 20 to 40% over market. Precedent multiples therefore run above trading multiples. Synergies expected by the buyer can also lift them.

## Steps
1. Screen for deals of the same type, in recent years and similar markets.
2. Collect deal EV and the target's trailing EBITDA or revenue.
3. Compute multiples. Take the median.
4. Apply to your target.

## Caution
Deals from a boom or a bust period carry that mood. A 2021 multiple may not apply in 2024. Always show the date.

## The football field
Bankers put the ranges from DCF, trading comps and precedents on one chart called the football field. Where the bars overlap is the defensible range. It is the standard way to show a [[fairness]] view or a pitch valuation in a [[pitchbook]].`,
          },
        ],
        quiz: [
          { q: 'Why use the median multiple rather than the mean?', opts: ['It is easier to calculate', 'It is less affected by outliers', 'The mean is always higher', 'Banks require it'], a: 1, why: 'One extreme peer can distort the mean. The median does not move much.' },
          { q: 'EV/EBITDA should be applied to…', opts: ['Net income', 'EBITDA', 'Share count', 'Book value'], a: 1, why: 'Match metric to multiple: EV with EBITDA.' },
          { q: 'Precedent multiples are usually higher than trading multiples because of…', opts: ['Lower risk', 'A control premium', 'Higher inflation', 'Accounting rules'], a: 1, why: 'Buyers pay extra to take control.' },
          { q: 'Peers trade at a median 8x EBITDA. Target EBITDA is 50, net debt 100. Implied equity value?', opts: ['300', '400', '500', '100'], a: 0, why: 'EV = 8 × 50 = 400. Equity = 400 − 100 = 300.' },
          { q: 'A football field shows…', opts: ['Valuation ranges from several methods', 'A stock\'s daily price', 'A debt maturity table', 'Fund performance'], a: 0, why: 'It overlays valuation ranges so you see where methods agree.' },
        ],
      },
      {
        id: 'c4',
        title: 'Private equity and the LBO',
        blurb: 'How buyout funds make returns.',
        build: 'lbo',
        lessons: [
          {
            id: 'c4-l1',
            title: 'How a buyout works',
            md: `An [[lbo]] buys a company using a large share of borrowed money, then uses the company's own cash flow to repay it.

## The structure
- **Uses**: what you pay (purchase EV) plus fees.
- **Sources**: debt from lenders plus equity from the fund. Buyout debt is often several times EBITDA, depending on markets and quality of the business.
- The firm's cash flow pays interest and repays debt over the hold, often 4 to 6 years.
- At [[exit]] you sell, repay remaining debt, and the rest is equity proceeds.

## Where returns come from
1. **EBITDA growth** from sales growth and better margins.
2. **Multiple change**: selling at a higher EV/EBITDA than you paid. Do not count on it.
3. **Deleveraging**: debt repaid from cash flow raises equity value.

This split is the [[returns-attribution]].

## Reading the output
[[moic]] shows how many times you got your money back. [[irr]] shows the annual rate, accounting for time. 2.5x over 5 years is about 20% IRR. 2.5x over 3 years is about 36%.

## A good LBO candidate
Stable cash flow, low capex, a defensible market, room to cut costs, and a fair entry price.`,
          },
          {
            id: 'c4-l2',
            title: 'Funds, fees and carry',
            md: `Private equity firms are managers of funds.

## The parties
- **LPs** (pension funds, endowments, wealthy families) supply capital.
- The **GP** finds deals, runs the fund and earns fees. See [[lp-gp]].

## The economics
- [[mgmt-fee]]: about 2% a year of committed capital.
- [[carry]]: about 20% of profits, usually only after LPs get a preferred return (often 8% a year).
- Funds last about 10 years. Capital is called as deals are done.

## Why leverage helps and hurts
Buy at 10x EBITDA with 5x debt: equity is half the price. If EV rises 20%, equity rises about 40%. If EV falls 20%, equity falls about 40%. Debt magnifies both ways, and fixed interest can break the firm in a downturn.

## What to watch
- [[dry-powder]]: lots of unspent capital pushes prices up.
- Interest rates: higher rates cut LBO returns, because interest eats cash and lenders lend less.`,
          },
        ],
        quiz: [
          { q: 'Which is NOT one of the three main sources of LBO returns?', opts: ['EBITDA growth', 'Multiple expansion', 'Deleveraging', 'Management fees'], a: 3, why: 'Fees are what the GP earns, not a return source of the investment.' },
          { q: 'Invest 100 and receive 200 after 5 years. The MOIC is…', opts: ['0.5x', '2.0x', '5.0x', '20%'], a: 1, why: 'MOIC = 200 / 100 = 2.0x. The IRR is about 14.9%.' },
          { q: 'Same 2.5x MOIC. Which has the higher IRR?', opts: ['Over 3 years', 'Over 7 years', 'Equal', 'Cannot tell'], a: 0, why: 'The shorter hold earns the same multiple faster.' },
          { q: 'Why do higher interest rates hurt LBO returns?', opts: ['Interest eats cash flow and lenders offer less debt', 'They lower EBITDA directly', 'Funds must pay more carry', 'They raise the multiple'], a: 0, why: 'More cash goes to interest, and lenders lend less.' },
          { q: '"Carry" refers to…', opts: ['Annual fee on committed capital', 'GP share of fund profits', 'Debt interest', 'Fund size'], a: 1, why: 'Carry is the share of profits, typically 20%.' },
        ],
      },
    ],
  },
  {
    id: 'vc',
    name: 'Venture capital',
    blurb: 'Startup rounds, cap tables and what investors look for.',
    levels: [
      {
        id: 'v1',
        title: 'Startup rounds and ownership',
        blurb: 'Pre- and post-money, dilution and the option pool.',
        build: 'captable',
        lessons: [
          {
            id: 'v1-l1',
            title: 'Rounds, valuation and dilution',
            md: `A startup raises money in rounds (pre-seed, seed, Series A and on). Each round sells new shares, so earlier owners keep a smaller slice of a hopefully bigger company.

## Pre-money and post-money
See [[pre-post]]. Post-money = pre-money + investment. Investor stake = investment / post-money.

**Example:** pre-money ₹8 crore, investment ₹2 crore. Post-money ₹10 crore. Investor owns 20%.

## Dilution
Everyone else is diluted by the new shares. A founder with 60% before the round owns 60% × (1 − 20%) = 48% after. See [[dilution]].

## The option pool
Investors want a pool of shares for future hires ([[option-pool]]), usually 10 to 15% post-money. They ask that it be created **before** their investment so it is part of the pre-money. Founders then bear the dilution, and the effective pre-money is lower. This is called the option pool shuffle. Use a [[cap-table]] to see it.

## Your learning check
Always ask: price per share, fully diluted shares, and who gets diluted by the pool.`,
          },
          {
            id: 'v1-l2',
            title: 'SAFEs, preferences and what VCs want',
            md: `## Early instruments
A [[safe]] (or a convertible note) is cash now for shares at the next priced round, usually with a **valuation cap** and/or **discount** so early money gets a better price.

## Key terms in a [[term-sheet]]
- **[[liq-pref]]**: with a 1x non-participating preference the investor takes the greater of their money back or their share of the sale. Participating adds the rest on top.
- **Board seats**, **pro-rata rights** (right to keep your percentage in later rounds), **anti-dilution** protection.

## How VCs think
Returns follow a [[power-law]]: a few winners return the fund. So a VC looks for companies that can be very large, not safe ones.

## Metrics VCs read
- [[arr]] and growth rate.
- [[nrr]]: above 100% means existing customers grow.
- [[cac-ltv]]: LTV/CAC above 3 is a common test.
- [[burn]] and runway: months of cash left. Raise with 6 to 9 months still in the bank, not 1.`,
          },
        ],
        quiz: [
          { q: 'Pre-money ₹6 cr. Investment ₹2 cr. Investor ownership?', opts: ['25%', '33%', '20%', '40%'], a: 0, why: 'Post-money is 8, so 2 / 8 = 25%.' },
          { q: 'A founder holds 50%. A round sells 20% of the company. Founder now holds…', opts: ['30%', '40%', '45%', '50%'], a: 1, why: '50% × (1 − 0.20) = 40%.' },
          { q: 'Creating the option pool before the investment mostly dilutes…', opts: ['The new investor', 'Existing holders', 'Nobody', 'Employees'], a: 1, why: 'The pool lands in the pre-money, so only existing holders bear it.' },
          { q: 'NRR of 120% means…', opts: ['Customers are leaving', 'Existing customers spend more over time', 'Revenue is 120 crore', 'Profit margin is 20%'], a: 1, why: 'Net of churn, existing customers produce 20% more revenue than a year ago.' },
          { q: 'Cash ₹3 cr, burn ₹50 lakh a month. Runway?', opts: ['3 months', '6 months', '12 months', '30 months'], a: 1, why: '300 lakh / 50 lakh = 6 months.' },
        ],
      },
    ],
  },
];

for (const t of TRACKS) t.levels.push(...(MORE[t.id] || []));

export const LEVELS = TRACKS.flatMap((t) => t.levels.map((l, i) => ({ ...l, track: t.id, index: i, prev: t.levels[i - 1]?.id })));
export const LEVEL = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
export const LESSON_COUNT = LEVELS.reduce((n, l) => n + l.lessons.length, 0);

/** open | quiz-passed | built */
export function levelState(s, lvl) {
  const unlocked = !lvl.prev || s.built[lvl.prev];
  return {
    unlocked: !!unlocked,
    lessonsDone: lvl.lessons.filter((l) => s.lessons[l.id]).length,
    quiz: s.quiz[lvl.id] ?? null,
    buildOpen: (s.quiz[lvl.id] ?? 0) >= PASS,
    built: !!s.built[lvl.id],
  };
}
