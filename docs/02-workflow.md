# 02. Workflow and push rules

```
feature branch  ->  develop  ->  staging  ->  main
   (build)         (we check)   (client checks)  (live)
```

| Step | Branch | Who checks | Moves on when |
|---|---|---|---|
| 1. Development | `develop` | Us | Checks pass and it looks right on phone and desktop |
| 2. Staging | `staging` | Us and the client | The client approves the staging link |
| 3. Live | `main` | Everyone sees it | Yash approves and merges |

## Rules
1. Nobody pushes directly to `develop`, `staging` or `main`. Every change is a pull request.
2. `staging` accepts changes only from `develop`. `main` accepts changes only from `staging`.
3. All automatic checks must pass before a merge.
4. No force pushes, and these three branches are never deleted.
5. Only Yash merges into `main`. Claude never does it without his clear yes.
6. Urgent fixes follow the same path, just faster.

## How the rules are enforced
- **GitHub branch rules** on all three branches: pull request required, checks required, force push and deletion blocked.
- **`branch-order` check**: fails any pull request that skips a step.
- **`checks`**: code style, types, build and browser tests. Added with the first website code.

GitHub does not let people approve their own pull request, so required approvals stay at 0. Rule 5 is a promise, not a lock.

## Merging
- Into `develop`: squash, so each task is one commit.
- `develop` to `staging` to `main`: normal merge commit. Squashing here makes the branches drift apart.

## Test enquiries
Development and staging send form emails to us. Only the live site sends to the client.

## If the live site breaks
Use Instant Rollback in Vercel to return to the last good version, then fix it through the normal path.

## Never commit
Passwords, API keys, client answers, budgets or customer enquiries. Keys live only in Vercel's environment variables.
