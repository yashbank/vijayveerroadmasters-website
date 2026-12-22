# Workflow (proposed)

| Branch | Site | Who sees it |
|---|---|---|
| `develop` | Development | Us |
| `staging` | Staging | Us and the client, for approval |
| `main` | Live site | Everyone |

1. Each task gets its own short branch, such as `feature/quote-form`.
2. It joins `develop` through a pull request, once the checks pass.
3. `develop` moves to `staging` for client review.
4. `staging` moves to `main` after the project owner approves. That publishes the live site.

**Automatic checks:** code style, build, browser tests, accessibility and speed.

**Rules, on all three branches:** changes only through a pull request; no force pushes; no deleting the branch. Merging into `main` is the project owner's decision. Passing checks become required once the checks exist.

**This repo is public.** Never commit passwords, API keys, client answers, budgets or customer enquiries. Keys go in the hosting settings.
