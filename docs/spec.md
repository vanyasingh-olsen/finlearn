# FinLearn: design

Date: 2026-12-16. Status: awaiting approval.

## Intent

Shivam has a B.Com and knows the basics. They want to break into VC, investment banking and private equity. They need to learn the terms and techniques, build real reports, models and dashboards as they learn, and keep the builds as portfolio pieces. They want a daily habit, so there is also a daily news feed (finance and AI) and a history section on past crises and deals.

It must work well on a phone and a laptop, and progress must follow them between the two.

## Goals

- A daily-use PWA, installable on a phone, that is also comfortable on a laptop.
- A level-based curriculum: lessons, then a quiz, then a guided build that unlocks. Builds get harder as levels are completed.
- Glossary of finance terms, searchable, linked from lessons.
- Daily news: broad coverage (about 20 to 30 stories/day) of finance, markets, deals, VC, central banks and AI. Each story has what happened and its impact.
- History tab: case studies of crashes, collapses and landmark deals.
- Portfolio page: every finished build, shareable and printable.
- Progress, notes and portfolio sync between devices.

## Non-goals

- No real-time market data, brokerage, or advice.
- No in-app AI chat, and no AI calls from the user's browser.
- No "how to use this in your learning" text on news stories (dropped by the user).
- No native app-store apps.

## Anti-goals (failure even if it technically works)

- Any recurring cost, or any dependence on the user's Claude usage while the app runs.
- Wrong finance content. Wrong formulas or wrong history facts are worse than missing content.
- Daily news that silently goes stale. If the job fails, the app must say how old the news is.

## Constraints

- Fully free to run: GitHub Pages, GitHub Actions, Supabase free tier, Google Gemini free tier, public RSS feeds.
- The running app never calls Claude. Claude (this session) is used once to build it and again when the user asks for new content.
- Free tiers change. The AI step must be one small swappable module.

## Approaches considered

1. Static app, progress in browser only. Simplest, but progress would not sync between phone and laptop. Rejected.
2. Static app plus free Supabase (email-link login, row-level security) for sync. Chosen by the user.
3. Full framework app with its own server. More moving parts and a hosting bill risk, for no benefit here. Rejected.

## Design

**App.** Static single-page app, installable (PWA, works offline for lessons already opened). Hosted on GitHub Pages. Tabs: Today (news), Learn, Build, Glossary, History, Portfolio.

**Content** lives in the repo as files, written once and extended over time:
- Learn: tracks (Core Finance, IB, PE, VC), each a ladder of levels. A level has lessons, a quiz and one build.
- Unlock rule: a build unlocks when its level's quiz is passed (pass mark 70%, retake allowed). The next level unlocks when the build is marked done.
- Build: step-by-step guided templates run in the browser. Inputs, formulas and charts are computed in the page. Ladder: 3-statement model, DCF, comps, LBO, merger model; VC: cap table, dilution across rounds, fund model. A dashboard build appears at each level.
- Glossary: term, plain definition, example, related terms. Lessons link to terms.
- History: case studies with timeline, cause, what broke, lesson, and links to related glossary terms and lessons. First batch: 1929, 1987, LTCM, dot-com, 2008 and Lehman, Eurozone crisis, SVB, FTX, Archegos. Facts get web-checked before they go in.
- Flashcards: spaced repetition built from glossary terms.

**Daily news job.** A GitHub Actions cron runs each morning. It fetches a fixed list of free RSS feeds, removes duplicates, sends the headlines to Gemini in a few batches to group, rank and summarize (what happened, impact, topic tag), and writes `news.json` into the repo. The site shows the date it was generated. If the job fails or the key is rejected, the previous file stays and the app shows a "news is N days old" banner.

**Sync.** Supabase email-link login. Tables: progress, notes, saved builds. Row-level security so each user reads and writes only their own rows. The Supabase public key is in the app by design. The Gemini key lives only in GitHub Actions secrets. The repo is public so Pages and Actions stay free, so nothing private goes in it.

**Keeping Supabase alive.** The free tier pauses after about a week of no activity. The daily job makes one cheap request to the database.

## Calls made by the builder (the user can override)

- Preact with Vite, hash routing, vite-plugin-pwa. Chart.js for charts.
- Lessons and history written in Markdown files; quizzes and glossary in JSON.
- Gemini as the news model, behind one function so it can be swapped.
- News feed list: about 15 reputable free RSS feeds across markets, deals, VC, macro and AI, kept in one config file.
- Only one user is expected, so there is no admin area.

## Build order

1. App shell, login and sync, glossary, first Core Finance levels with quizzes.
2. Daily news job and Today tab.
3. History tab.
4. Guided builds and Portfolio, then more levels and tracks over time.

## Open for the user later

- Create a free Gemini API key and a free Supabase project (walked through when we reach phase 1 and 2).
- Create a public GitHub repo for the site.
