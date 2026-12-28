# Rules for Claude Code

Website for Vijay Veer Roadmasters, a UK van haulage and courier firm. Read `TASKS.md` first, then the document for the task in hand.

## Always
- Work on a `feature/` branch from `develop`. Follow `docs/02-workflow.md`.
- Build only what `docs/05-prd.md` lists. Follow `docs/07-style-guide.md` for looks and wording.
- Keep company facts in `src/content/site.ts` only.
- Design for phones first. Check 390 px and 1440 px screenshots before saying a section is done.
- Run code style, types, build and tests before each pull request.
- Check the current official documentation for a library before using it.
- Keep replies very short. Update `TASKS.md` when a task is finished.

## Never
- Invent facts, reviews, numbers, licences or insurance. List what is missing instead.
- Commit secrets, client answers or customer enquiries. **This repo is public.**
- Show lorries, or a maker badge on the 3D vans. The firm runs vans only.
- Use a photo without recording its source and licence in `docs/image-sources.md`.
- Push directly to `develop`, `staging` or `main`, or skip a step between them.

## Ask Yash first
- Merging into `main`
- Changing DNS or the domain
- Spending money or adding a paid service
- Sending anything to the client
