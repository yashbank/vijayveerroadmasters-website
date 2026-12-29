# Vijay Veer Roadmaster website

Website for a UK van haulage, freight and courier firm based in Stoke-on-Trent. It covers the whole UK, 24 hours a day, 7 days a week.
Live address (planned): vijayveerroadmasters.co.uk

**Stage now: the website is built on `develop` from the design the client is reviewing.** The live build stays locked until the open facts in `src/content/site.ts` are settled.

## Run it

```
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Before a pull request: `npm run format`, `npm run lint`, `npm run types`, `npm run build`, `npm test`.

## Documents

| File | What it answers |
|---|---|
| [TASKS.md](TASKS.md) | What is done, what is next, and when |
| [CLAUDE.md](CLAUDE.md) | Rules for Claude Code in this repo |
| [01 Requirements](docs/01-requirements.md) | What do we still need from the client? |
| [02 Workflow](docs/02-workflow.md) | How does a change reach the live site? |
| [03 Tools](docs/03-tools.md) | What do we use for each job? |
| [04 BRD](docs/04-brd.md) | Why are we building this, and for whom? |
| [05 PRD](docs/05-prd.md) | What will the site do, and how do we check it? |
| [06 Architecture](docs/06-architecture.md) | How is it built, and where does an enquiry go? |
| [07 Style guide](docs/07-style-guide.md) | How should it look and sound? |
| [08 SEO](docs/08-seo.md) | How will people find it on Google? |
