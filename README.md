# FinLearn

Daily finance learning for VC, investment banking and private equity. Installable on phone and laptop. Free to run.

## Use it
```
npm install
npm run dev      # http://localhost:5173
npm test         # finance maths + news parser
npm run news     # fetch today's news into public/news.json
```
Progress is saved in the browser. Turn on sync (below) to share it between devices.

## What is in it
- **Today**: next step, flashcards due, streak, and daily finance and AI news.
- **Learn**: levels of lessons, a quiz (70% to pass), then a build. Finishing a build opens the next level.
- **Build**: ratio dashboard, DCF, comps with football field, LBO, cap table. Saved builds go to **Portfolio** (print or save as PDF).
- **Glossary** and **Flashcards** (spaced repetition). **History** of crashes, frauds and deals.

## Put it online (all free)
1. Create a public GitHub repository and push this folder to `main`.
2. Repo Settings, Pages: set Source to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and deploys, and refreshes the news every day at 06:00 IST.

## Sync between phone and laptop
1. Create a free project at supabase.com. In the SQL editor run `supabase/schema.sql`.
2. In Authentication, URL configuration, add your site URL (the Pages address).
3. In the repo, Settings, Variables, add `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the anon public key; it is meant to be public).
4. Open the app, Settings, enter your email, open the link you receive on each device.

## AI impact notes in the news (optional)
Without a key the news is headlines only. For impact notes: create a free key at Google AI Studio and add it as repo **secret** `GEMINI_API_KEY`. The model is `gemini-3.1-flash-lite` by default; override with the `GEMINI_MODEL` environment variable if Google renames it. If the AI step fails the job falls back to headlines.

## Adding content
Lessons, quizzes: `src/content/curriculum.js`. Terms: `src/content/glossary.js`. History: `src/content/history.js`. News sources: `scripts/feeds.json`.
