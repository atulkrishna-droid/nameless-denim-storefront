# GitHub handover

Updated: 2026-12-10

## Required destination

- Owner: `atulkrishna-droid`
- Repository: `nameless-denim-storefront`
- Required visibility: **Private**
- Expected HTTPS remote: `https://github.com/atulkrishna-droid/nameless-denim-storefront.git`

The remote was not inspected or created in this session because the configured GitHub CLI token is invalid. No push, remote creation or commit was attempted.

## Local Git state

The project’s `.git/` directory exists but is empty and read-only. Git reports that this workspace is not a repository; no branch, history or remotes can be recovered. Local Git user name and email values are present in configuration and were not changed. The configured email was not independently verified against GitHub. No files were staged or committed.

## Pre-upload review

- `.gitignore` excludes `.env`, `.env.*` other than the exact safe `.env.example`, generated builds, node modules, credential/key files, local database files and backup directories. A temporary Git repository check confirmed those rules while keeping Prisma migration SQL included.
- Secret scan found no high-confidence private-key, GitHub/AWS/Google/Slack token or JWT patterns in source/config/docs. `.env` was inspected without revealing values; its database URLs resolve to local loopback. It is excluded from Git.
- `npm audit --offline` reported 0 vulnerabilities from local audit data.
- Typecheck, production build, navigation/video/catalogue/migration/commerce/business tests and Prisma schema validation passed. Server tests could not start due loopback `EPERM`; database tests did not run because `DATABASE_URL_TEST` is not set.
- A clean isolated `npm ci` was not run. Existing `node_modules` were preserved; no dependency changes were needed.

## Safe owner next step

Authenticate the GitHub CLI as the intended owner using the browser flow; do not paste tokens into commands:

```sh
gh auth login --hostname github.com --web
gh auth status --hostname github.com
```

Then verify repository ownership and privacy before any upload:

```sh
gh repo view atulkrishna-droid/nameless-denim-storefront --json nameWithOwner,isPrivate,url
```

Verify the active account and a verified primary Git commit email before configuring Git identity or committing:

```sh
gh api user --jq .login
gh api user/emails --jq '.[] | select(.verified == true and .primary == true).email'
```

If the account is not `atulkrishna-droid`, or there is no verified primary email, stop and ask the owner. Do not guess a Git commit email.

If it does not exist, create it explicitly private only after the final staged-file review:

```sh
gh repo create atulkrishna-droid/nameless-denim-storefront --private
```

The current `.git` directory is empty/read-only, so local Git initialization/commit must be performed in an environment where that directory can be safely initialized. Do not delete it or force-push. Review the complete staged file list and secret scan again before the first push. Keep the repository private. After verified auth and identity, inspect the source directory, initialize only the empty metadata directory if still empty, stage intentionally, review `git status` and `git diff --cached`, then commit. Add the verified remote and push the reviewed branch without force:

```sh
git remote add origin https://github.com/atulkrishna-droid/nameless-denim-storefront.git
git push -u origin main
```

If the remote already contains commits, fetch and inspect the history first; do not overwrite it or force-push.
