# Production Deployment Pipeline Design

## Intent

Successful CI currently proves that GroupGrow builds, but does not publish the Worker. Production can therefore remain behind GitHub. Make the release path explicit, main-only, auditable, and verifiable without changing Cloudflare production settings or exposing credentials.

## Goals

- Pull requests and `fix/**` / `feat/**` pushes run verification only.
- A push to `main` runs the same verification, then deploys the Worker only after verification succeeds.
- Deployment uses the existing OpenNext/Wrangler scripts and preserves dashboard-managed Worker variables (`--keep-vars`).
- The workflow verifies and records the active production Worker deployment/version and deployment URL.
- Incorporate the verified `fix/cloudflare-workers-build` commit into the release path.
- Resolve PR #1's conflicts by merging current `main` into its feature branch with a normal merge commit, preserve non-conflicting PR work, and merge it through GitHub after checks pass.

## Non-goals

- Do not deploy preview/feature branches or from pull-request workflows.
- Do not force-push, auto-merge a PR, change Cloudflare Worker bindings/routes/secrets, or replace live Worker settings.
- Do not print or store credential values in logs or repository files.

## Constraints and verified state

- `.github/workflows/ci.yml` is the only existing workflow. It runs install, typecheck, lint, tests, Next build, OpenNext build, and Wrangler dry-run; it has no deployment job.
- CI run #11 passed for `fix/cloudflare-workers-build` at `1c70d519`.
- PR #1 (`feat/live-explore-search` → `main`) is open and has six conflicts: `eslint.config.mjs`, `package.json`, `src/app/explore/page.tsx`, `src/app/page.tsx`, `src/components/community-card.tsx`, and `src/components/header.tsx`.
- Main already contains a newer live Supabase explore/search implementation. Where PR #1 overlaps it, keep main's current behavior; retain PR-only additions and make no blanket “accept ours/theirs” resolution.
- No repository Actions secrets, Actions variables, or GitHub environments currently exist. `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are unavailable in the execution environment, so current production version inspection/deployment cannot yet be performed.
- A production environment must be configured in GitHub with a least-privilege `CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID`; public build variables must also be supplied: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Configure these in GitHub, never in source or chat. Existing Cloudflare runtime secrets remain managed in Cloudflare.

## Approaches

### CI and deployment

1. **Selected — separate deploy job in the existing workflow.** Keep one `verify` job for PRs and all configured branch pushes. Add a `deploy` job that requires `verify`, is limited to `push` on `main`, and uses the `production` GitHub environment. This makes the verification-to-deployment dependency explicit and keeps credentials out of untrusted PR jobs.
2. **Separate `workflow_run` deployment workflow.** This separates permissions, but adds cross-workflow event/commit validation and is easier to misconfigure against untrusted workflow runs.
3. **Keep deployment manual.** Safest for production settings but does not meet the requested automatic main-branch release.

### PR conflict handling

1. **Selected — merge `main` into PR #1's branch, then merge it normally through GitHub after checks pass.** This preserves history and avoids rewriting/pushing over branch work. Resolve each overlap deliberately; the user explicitly requested the merge.
2. Rebase PR #1 onto `main`. This rewrites the feature branch and requires a force push, so it is excluded.

## Deployment behavior

The deploy job will run only for `github.event_name == 'push'` and `github.ref == 'refs/heads/main'`, after `verify` succeeds. It will scope the Cloudflare token to the production job/environment, fail closed when required credentials/configuration are absent, and invoke the existing `npm run deploy` script, which builds with OpenNext and deploys with `--keep-vars`.

After deployment, run `wrangler deployments status --name groupgrow --json`; require a production deployment with an active version and record only non-secret fields (deployment ID, version ID, deployment timestamp, and URL). Do not claim a production release until this post-deploy check succeeds. A failed verification or missing secret must prevent deployment.

## Open release blocker

Production deployment and live Worker version verification cannot happen until a repository administrator configures the production GitHub environment and required secret/variables. No secret value should be sent in chat. The implementation may be prepared and verified locally, but this blocker remains until GitHub Actions can authenticate to Cloudflare and the resulting live deployment is verified.

## Selected calls

- Deployment workflow changes remain in a PR until the required production settings are available and CI passes; then merge through GitHub, never by direct push.
- PR #1 will be updated with a merge commit, fully checked, and merged through GitHub as requested; no automatic merge setting is enabled.
- Include the `fix/cloudflare-workers-build` change at `1c70d519` in the release PR so the verified branch change is not omitted from `main`.
- Deployment is automatic for a verified `main` push, subject to the repository's production environment protections.
- Do not alter existing Cloudflare settings; preserve Worker variables with the existing deployment command.
