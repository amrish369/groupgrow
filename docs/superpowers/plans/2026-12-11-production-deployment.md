# Production Deployment Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make verified pushes to `main` deploy GroupGrow to Cloudflare and prove which Worker version is live, while keeping feature and pull-request events verification-only.

**Architecture:** Extend the current CI workflow with a credential-scoped production deploy job that depends on verification and can run only on `main` pushes. Include the already-verified Cloudflare branch change, update PR #1 with a non-rewriting merge from `main`, resolve overlapping code in favor of current live behavior, then merge through GitHub only after checks and production credentials are ready.

**Tech Stack:** GitHub Actions, npm, Next.js 15, OpenNext Cloudflare adapter, Wrangler 4, GitHub production environment.

**Spec:** `docs/superpowers/specs/2026-12-11-production-deployment-design.md`

## Global Constraints

- Feature branches and pull requests run verification only; only a successful `main` push may deploy.
- Use the existing `npm run deploy` script; preserve Cloudflare-managed values with `--keep-vars`.
- No secret values in source, chat, logs, or build artifacts.
- Never force-push, overwrite Cloudflare settings, or enable automatic PR merging.
- Production deployment and live version verification are blocked until the `production` GitHub environment and required secrets/variables are configured.

## Review Focus

- Pull request or feature-branch runs must not receive or use Cloudflare credentials; verify deploy job conditions and inspect its environment scope.
- A failed verification job must prevent deployment; verify `needs: verify` and main-only `if`.
- Missing production credentials/public build variables must fail before `npm run deploy`, without echoing values; verify the preflight guard.
- Post-deploy verification must fail if the reported active deployment/version does not match this GitHub SHA; exercise matching and non-matching status fixtures.
- The deployment URL must be the configured `NEXT_PUBLIC_APP_URL`, checked for an HTTP success response without logging response content.

---

### Task 1: Add the main-only deployment job

**Files:**
- Modify: `.github/workflows/ci.yml`
- Carry forward: `origin/fix/cloudflare-workers-build` commit `1c70d519` before workflow edits

**Interfaces:**
- Consumes: Existing `verify` job and `npm run deploy`.
- Produces: `deploy` job gated on successful verification, `push` event, and `refs/heads/main`; production credentials scoped to the `production` environment.

- [ ] **Step 1: Carry forward the verified branch**

Before editing the workflow, re-check that `origin/fix/cloudflare-workers-build` contains only the expected commit over `origin/main`, then fast-forward this PR branch to it.

- [ ] **Step 2: Add deploy eligibility and environment wiring**

Add a `deploy` job with `needs: verify`, a condition requiring a push to `main`, `environment: production`, and only `contents: read` permissions. Map `CLOUDFLARE_API_TOKEN` from the production secret, and map `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from production/repository variables.

- [ ] **Step 3: Fail closed on missing configuration**

Add a preflight step that checks each required value is non-empty without printing it. Do not start the deploy command if any are missing.

- [ ] **Step 4: Use the existing deployment script**

Install locked dependencies with `npm ci`, then call `npm run deploy` with a deployment message containing only the GitHub commit SHA. Keep `--keep-vars` behavior from the existing script.

- [ ] **Step 5: Push the pipeline PR**

Push the feature branch normally, create a pull request to `main`, and confirm the CI run is verification-only.

- [ ] **Step 6: Inspect the workflow**

Run `git diff --check`; validate workflow syntax with `actionlint` if installed, otherwise parse YAML and inspect the job condition/dependency. Confirm no deploy condition is reachable from `pull_request`, `fix/**`, or `feat/**`.

Expected: workflow syntax is valid and only a verified main push can reach the deploy job.

### Task 2: Verify the deployed Worker version and URL

**Files:**
- Modify: `.github/workflows/ci.yml`
- Create: `scripts/verify-worker-deployment.mjs`
- Test: `scripts/verify-worker-deployment.test.mjs`

**Interfaces:**
- Consumes: Production deployment command and `NEXT_PUBLIC_APP_URL`.
- Produces: `verifyWorkerDeployment(status, expectedSha)` returning `{ deploymentId, versionId, createdOn }`; logs those fields and the deployment URL only.

- [ ] **Step 1: Add a version identity assertion**

After deploy, pipe `wrangler deployments status --name groupgrow --json` into `scripts/verify-worker-deployment.mjs`. Assert the deployment annotation `workers/message` is exactly `github:${GITHUB_SHA}` and that exactly one version is serving 100% traffic.

- [ ] **Step 2: Add an HTTP smoke check**

Request `NEXT_PUBLIC_APP_URL` with a finite timeout and fail unless it returns success. Do not print page contents or credentials.

- [ ] **Step 3: Validate status parsing**

Write Vitest cases for a matching deployment, mismatched SHA, absent active version, and partial traffic. Keep the parser testable without Cloudflare credentials.

Expected: the job fails rather than reporting success for a stale, partial, or unidentifiable production deployment.

### Task 3: Reconcile PR #1 without rewriting history

**Files:**
- Modify on PR branch `feat/live-explore-search`: `eslint.config.mjs`, `package.json`, `src/app/explore/page.tsx`, `src/app/page.tsx`, `src/components/community-card.tsx`, `src/components/header.tsx`
- Preserve all non-conflicting PR files and additions.

**Interfaces:**
- Consumes: `origin/main` and current PR #1 head.
- Produces: A merge commit on the PR branch; no force push and no automatic PR merge.

- [ ] **Step 1: Re-check PR head before updating**

Fetch `origin`, confirm PR #1 still targets `main`, and verify its current head SHA matches the inspected SHA. Stop if it changed unexpectedly.

- [ ] **Step 2: Merge `main` into the PR branch**

Use a dedicated worktree and a regular merge commit; do not rebase, reset, or force-push.

- [ ] **Step 3: Resolve conflicts deliberately**

Keep the current main implementation where it already provides live Supabase search/discovery. Preserve PR-only functionality where it is still unique and compatible. Do not blindly take one side for all conflicts.

- [ ] **Step 4: Verify the merged PR branch**

Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run cloudflare:build`, and `npm run cloudflare:dry-run`. Review the merge diff and confirm no current main functionality or PR-only addition was unintentionally removed.

- [ ] **Step 5: Push the merge commit normally**

Push to the existing PR head branch without `--force`; verify the remote head SHA. Keep it open until the deployment pipeline is ready and checks pass, then merge it through GitHub as requested.

### Task 4: Verify release prerequisites and complete production release

**Files:**
- No repository files for secret values; GitHub `production` environment settings only.

**Interfaces:**
- Consumes: Main-branch deployment workflow and GitHub-managed production credentials/configuration.
- Produces: Verified deployed Worker version and deployment URL, or an explicit blocker if credentials are unavailable.

- [ ] **Step 1: Confirm production settings by name only**

Use GitHub secret/variable metadata to confirm required names exist; never retrieve or print secret values. Confirm the production environment allows only `main` deployments.

- [ ] **Step 2: Merge the pipeline PR through GitHub**

After pipeline PR checks pass and production settings are configured, use a normal GitHub merge (no direct push or force push). Do not merge if required deployment credentials are absent. Verify that this main push deploys successfully.

- [ ] **Step 3: Merge PR #1 through GitHub**

After the conflict-updated PR #1 passes checks, merge it through GitHub normally. Require its resulting `main` push to pass verification and production deployment.

- [ ] **Step 4: Verify the production run**

Expected: the latest main commit's Worker version is active in Cloudflare and the configured production URL returns HTTP success. If GitHub credentials remain unavailable, stop and report the exact missing setting names; do not claim deployment completion.

### Task 5: Final verification and reporting

**Files:**
- No additional files.

- [ ] Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run cloudflare:build`, and `npm run cloudflare:dry-run` on the final merged tree.
- [ ] Verify the pushed commit(s), PR state, main-branch run, active Wrangler deployment/version, and live URL with fresh output.
- [ ] Report every changed file, commits/PRs, deployment URL, active version ID, and any unresolved blocker. Do not report production completion unless live verification passed.
