// Additional curated levels. Same rules as curriculum.js; appended to their tracks there.
export const MORE = {
  core: [
    {
      id: 'c5',
      title: 'Mergers and acquisitions',
      blurb: 'How a deal runs, and whether it raises the buyer\'s EPS.',
      build: 'merger',
      lessons: [
        {
          id: 'c5-l1',
          title: 'How a deal runs',
          md: `[[m-and-a]] is a project with a fixed sequence. Know it and you can follow any deal in the news.

## The two sides
- **Sell-side** banks help a company or owner sell: they prepare the materials, find buyers and run the auction.
- **Buy-side** banks help a buyer find targets, value them and negotiate.

## Stages of a sell-side process
1. **Preparation**: a short teaser, then the [[cim]] and a data room.
2. **First round**: buyers send non-binding indications of interest (IOIs) with a rough price.
3. **Second round**: a short list meets management and does [[due-diligence]].
4. **Final bids** and negotiation of the purchase agreement, including price, [[earnout]] and warranties.
5. **Signing, approvals and closing.**

## How the price is paid
Cash (often funded with new debt), shares of the buyer, or a mix. The mix changes who carries the risk and what happens to earnings per share: that is the next lesson.

## India: two rules worth knowing
- Under SEBI's takeover regulations, acquiring **25% or more** of the voting rights of a listed company triggers a mandatory open offer to buy a further **26%** from public shareholders.
- Large deals may need approval from the Competition Commission of India.

## How buyers value a target
DCF, [[comps]], [[precedent]] and an LBO analysis, which shows what a financial buyer could afford to pay. See [[synergy]] for why strategic buyers can pay more.`,
        },
        {
          id: 'c5-l2',
          title: 'Accretion and dilution',
          md: `A merger model asks one question: after the deal, are the buyer's earnings per share higher ([[accretion]]) or lower (dilution)?

## Steps
1. Buyer's standalone EPS = net income / shares.
2. Price paid for the target's equity = offer price × target shares.
3. Split the price into cash and stock.
   - New shares issued = stock part / buyer's share price.
   - Cash is usually borrowed: after-tax interest = debt × rate × (1 − tax).
4. Pro forma net income = buyer's + target's + after-tax synergies − after-tax interest.
5. Pro forma shares = buyer's shares + new shares.
6. Pro forma EPS = pro forma net income / pro forma shares. Compare with step 1.

## Rules of thumb
- **All-stock**: the deal is accretive if the target's P/E at the price paid is **lower** than the buyer's own P/E. You are swapping expensive shares for cheaper earnings.
- **All-cash**: accretive if the target's earnings yield at the price paid (net income / price) is **higher** than the after-tax cost of debt.
- Synergies add to the earnings and can turn a dilutive deal accretive. Ask for the **break-even synergies**.

## Worked example
Buyer: net income 1,000, 500 shares at 40 (EPS 2.00, P/E 20). Target: net income 150, 100 shares, offer 16 (price 1,600, P/E 10.7). All stock: new shares = 1,600 / 40 = 40. Pro forma EPS = 1,150 / 540 = 2.13. Accretive by about 6%.

## A warning
EPS accretion is not value creation. A deal can be accretive and still destroy value if the price is too high. Always read it next to the valuation and [[fairness]] work.`,
        },
      ],
      quiz: [
        { q: 'In India, acquiring what share of a listed company triggers a mandatory open offer?', opts: ['10%', '25%', '51%', '75%'], a: 1, why: 'The SEBI takeover regulations set the trigger at 25% of voting rights, with an offer for a further 26%.' },
        { q: 'In an all-stock deal, the buyer\'s EPS rises when…', opts: ['The target\'s P/E is below the buyer\'s P/E', 'The target\'s P/E is above the buyer\'s P/E', 'The target has no debt', 'Synergies are zero'], a: 0, why: 'The buyer issues shares at a high multiple to buy earnings at a lower multiple.' },
        { q: 'What does an IOI stand for in a sale process?', opts: ['Index of income', 'Indication of interest', 'Investment on invoice', 'Initial offer of insurance'], a: 1, why: 'First-round bidders submit a non-binding indication of interest.' },
        { q: 'A deal is paid in cash raised from new debt. What reduces pro forma net income?', opts: ['New shares issued', 'After-tax interest on the debt', 'Goodwill', 'Dividends'], a: 1, why: 'Interest on the new debt is a cost, reduced by the tax shield.' },
        { q: '"Break-even synergies" are…', opts: ['The synergies that make pro forma EPS equal to standalone EPS', 'The legal fees of the deal', 'Synergies promised to shareholders', 'The cost of integration'], a: 0, why: 'They show how much cost saving or extra profit the deal needs to avoid dilution.' },
      ],
    },
  ],
  vc: [
    {
      id: 'v2',
      title: 'How a VC fund makes money',
      blurb: 'Fees, carry, the power law and the numbers LPs watch.',
      build: 'fund',
      lessons: [
        {
          id: 'v2-l1',
          title: 'Fund economics and the power law',
          md: `A VC firm manages funds. Each fund has a few simple levers: its size, its fees and its [[carry]].

## The structure
- [[lp-gp]]: LPs commit capital, the GP invests it.
- [[mgmt-fee]]: about 2% of committed capital a year, for about 10 years. On a 100 fund that is 20 over the life.
- [[carry]]: about 20% of profit, paid after LPs have received their capital back.
- Life of about 10 years, with new investments in the first 3 to 5.

## The arithmetic
Fund size 100. Fees 20 over the life, so about 80 is invested. LPs want a net 3x: 300 back.
Net to LPs = gross − 20% × (gross − 100) = 0.8 × gross + 20. For 300, gross must be **350**. That is **4.4x** on the 80 invested.

## Why the [[power-law]] matters
Most startups return little or nothing. A handful carry the fund. To reach 4.4x on the whole portfolio, a few investments must return 20x or more. That is why VCs say no to safe, small outcomes.

## What it means for founders
A VC needs your company to be capable of a very large outcome. A great 3x business can still be a bad fit for a fund.`,
        },
        {
          id: 'v2-l2',
          title: 'DPI, TVPI and the J-curve',
          md: `LPs judge a fund on several numbers. Learn what each one counts.

- **Paid-in capital**: the money LPs have actually sent.
- **DPI**: distributions to paid-in. Cash actually returned. A DPI of 1.0x means LPs have their money back.
- **RVPI**: residual value to paid-in: what the remaining investments are marked at.
- **TVPI** = DPI + RVPI. The total value created, paper plus cash. It resembles [[moic]] at fund level.
- **[[irr]]**: the annualised return, which depends on timing.

## The J-curve
Early on, fees are paid and young companies are held at cost or written down, so reported returns dip below zero. Later, as winners are marked up and sold, they climb. Plotted over time the curve looks like a J. A 3-year-old fund with a 0.9x TVPI is normal. A 3-year-old fund claiming 3x is a question to ask.

## Marks are opinions
RVPI is the GP's estimate. Only DPI is cash. When comparing funds of different ages, compare against the same vintage year and read DPI alongside TVPI.

## Worked example
Paid-in 100. Distributions 40. Remaining investments marked at 120. DPI 0.4x, RVPI 1.2x, TVPI 1.6x.`,
        },
      ],
      quiz: [
        { q: 'A 100 fund charges 2% a year for 10 years. Total fees?', opts: ['2', '10', '20', '200'], a: 2, why: '2% × 100 × 10 = 20.' },
        { q: 'On that fund, what gross proceeds give LPs 3.0x net with 20% carry on profit above 100?', opts: ['300', '350', '400', '240'], a: 1, why: 'Net = 0.8 × gross + 20 = 300, so gross = 350.' },
        { q: 'Which number counts only cash actually returned to LPs?', opts: ['TVPI', 'RVPI', 'DPI', 'IRR'], a: 2, why: 'DPI is distributions divided by paid-in capital.' },
        { q: 'The J-curve means…', opts: ['Returns look low early because fees come before gains', 'Funds lose money in year 10', 'Fees fall each year', 'Carry is paid up front'], a: 0, why: 'Fees and write-downs come first; gains arrive later.' },
        { q: 'Paid-in 100, distributions 40, remaining value 120. What is TVPI?', opts: ['0.4x', '1.2x', '1.6x', '2.8x'], a: 2, why: '(40 + 120) / 100 = 1.6x.' },
      ],
    },
    {
      id: 'v3',
      title: 'Read a SaaS startup',
      blurb: 'The metrics investors use to judge a subscription company.',
      build: 'saas',
      lessons: [
        {
          id: 'v3-l1',
          title: 'Revenue, retention and unit economics',
          md: `Subscription ("SaaS") businesses are judged on a small set of numbers.

## Revenue
- **MRR** is monthly recurring revenue; **[[arr]]** = MRR × 12.
- **Churn**: share of customers (logo churn) or revenue (revenue churn) lost each month.

## Retention
- **[[nrr]]**: revenue now from customers you had a year ago, including upsell and churn. Above 100% means the base grows by itself. 110% to 120% is strong for business software.
- **Gross revenue retention** ignores upsell, so it cannot exceed 100%.

## Unit economics ([[cac-ltv]])
- **CAC**: sales and marketing spend / new customers won.
- **Lifetime value** (monthly) = revenue per customer × gross margin / monthly churn.
- **LTV / CAC** above about 3 is the usual test.
- **CAC payback** = CAC / (revenue per customer × gross margin). Under about 12 to 18 months is healthy.

## Example
Revenue per customer 2 a month, gross margin 75%, churn 2% a month, CAC 20.
LTV = 2 × 0.75 / 0.02 = 75. LTV/CAC = 3.75. Payback = 20 / 1.5 = 13.3 months.

## Caution
Metrics are easy to flatter. Ask how churn is defined, whether CAC includes all sales costs, and how much revenue is one-off.`,
        },
        {
          id: 'v3-l2',
          title: 'Growth efficiency and runway',
          md: `Growth is valuable only if it is bought at a sensible price.

## Rule of 40
Growth rate + profit margin, in percent. At or above 40 is healthy for a scaled software company. 50% growth with a −20% margin scores 30.

## Burn multiple
Net burn divided by net new ARR in the same period. It asks: how many rupees did you burn for each rupee of new recurring revenue? A common reading: under 1x is excellent, 1x to 2x is acceptable, above 2x is a concern. Burn 100 for 50 of net new ARR is 2.0x.

## Runway
Cash / monthly net burn ([[burn]]). Founders usually start raising with at least 9 to 12 months left, because rounds take months.

## Reading a story
- High growth, high burn multiple: growth is expensive. Investors want to see it improve with scale.
- Low growth, low burn: efficient, but a venture fund may not see a big enough outcome.
- High NRR with weak new-customer sales: a good base but a go-to-market problem.

Put these next to [[unit-economics]] and the valuation, and you can say in a few lines whether a startup is a good investment.`,
        },
      ],
      quiz: [
        { q: 'NRR of 110% means…', opts: ['10% of customers churned', 'Last year\'s customers now pay 10% more in total, net of churn', 'Revenue grew 110%', 'Gross margin is 110%'], a: 1, why: 'Net revenue retention includes upsell and churn from the same group of customers.' },
        { q: 'Revenue per customer 2 a month, gross margin 75%, monthly churn 2%. LTV is…', opts: ['30', '75', '100', '150'], a: 1, why: '2 × 0.75 / 0.02 = 75.' },
        { q: 'CAC is 20, revenue per customer 2, gross margin 75%. CAC payback in months?', opts: ['6.7', '10', '13.3', '20'], a: 2, why: '20 / (2 × 0.75) = 13.3.' },
        { q: '50% growth with a −20% margin gives a Rule of 40 score of…', opts: ['70', '30', '−10', '40'], a: 1, why: '50 + (−20) = 30, below the 40 benchmark.' },
        { q: 'Net burn 100, net new ARR 50. Burn multiple?', opts: ['0.5x', '1.0x', '2.0x', '50x'], a: 2, why: '100 / 50 = 2.0x.' },
      ],
    },
  ],
};
