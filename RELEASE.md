# Static release and rollback runbook

This is a release checklist, not a deployment configuration. No hosting provider, cloud account, production URL, automation or expenditure is authorized/configured by this file. The release owner must choose an approved static host and record the target, operator, approver, candidate commit and previous release before publishing. Do not use Vite dev or preview as a production server.

## Build a release candidate

Use a fresh checkout at an immutable commit with a clean working tree. Validated review toolchain: Node 22.23.3, npm 10.9.9 on Linux. package.json declares supported Node/npm ranges and the reference npm version. Use the same exact toolchain for reproducibility checks.

```sh
npm ci
npm audit
npm test
npm run check
npx playwright install chromium
# Linux test runners may need: npx playwright install-deps chromium
npm run test:browser
npm run test:production
npm run build
```

The production test builds and serves `dist` locally at `http://127.0.0.1:4175/agentic-game/` on strict loopback port 4175; the other browser suite tests the source model/development server. Screenshots use Playwright's own output directories. Record all command results and the source commit. Stop on unexpected failures or audit findings; review findings for applicability before approving a release.

Build twice using that pinned toolchain and compare SHA-256 values of every file in `dist`. Preserve a release directory named for the commit containing the **complete** `dist`, a sorted SHA-256 manifest, and an external build record (commit, Node/npm versions, verification output). Do not place the manifest inside `dist` before hashing it. Example on Linux, with the working directory at the repository root:

```sh
find dist -type f -print0 | sort -z | xargs -0 sha256sum > ../candidate.sha256
```

For independent reproducibility, repeat `npm ci` and build in a second fresh checkout of the same commit, then compare relative paths and hashes. Archive both source lockfile and build evidence. Upload the already-tested artifact; do not rebuild on the production host. Keep the last known good complete artifact and its manifest accessible to the authorized release operator.

## Host contract and approval gates

- The production bundle targets the GitHub Pages project path `/agentic-game/`. `vite.config.js` sets this base for builds and previews; development stays at `/`. Publish the contents of `dist` at that prefix, with entry `/agentic-game/` and hashed assets under `/agentic-game/assets/`. For another host path, update the configured base, rebuild and test that exact prefix before approval. This configuration does not publish the site or configure GitHub Pages.
- Serve over HTTPS. `index.html` must have HTML MIME type, JS `text/javascript` or `application/javascript`, and CSS `text/css`. Missing assets must return 404 rather than the HTML entry page.
- Serve HTML with `Cache-Control: no-cache` (revalidation); hashed files under `/agentic-game/assets/` may use `public, max-age=31536000, immutable`. Publish HTML and matching assets atomically, retaining older hashed assets for existing tabs when possible.
- Configure and verify `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, an appropriate HSTS policy for the actual domain, and a framing policy. Suggested CSP for this self-contained game: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. Test actual response headers and behavior on an approved staging target; header policy depends on the host and is not supplied by Vite preview.
- Publish only static `dist` files. Exclude source, `.git`, node_modules, test output and private build records. No backend, secrets, runtime npm installation, AWS, database, migrations or paid service is needed.
- Release approval requires repository tests green, review of this candidate's defects/accepted limitations, a verified host-contract staging smoke, and named release and rollback owners. No generic readiness report substitutes for that approval.

## Smoke after staging and after an authorized publication

Verify real HTTP status, content types, cache and security headers for `/agentic-game/`, the linked JS and CSS, and a nonexistent asset. Check browser console and network for errors or unexpected outbound requests. Exercise title/start, movement/jump, pause/resume and focus loss, healing and guidance, pulse unlock/scaling, death/retry, all street exits, final victory/replay. Check desktop sizes and keyboard focus; test supported browsers on the actual target. Compare served asset hashes with the approved artifact. Record timestamp, URL and results without adding analytics or accounts.

## Rollback

Triggers include unavailable entry/assets, mismatched artifacts, persistent console errors, broken input/progression, or a newly identified material security defect. The named release owner authorizes rollback and the operator atomically restores the previous **complete** versioned artifact, including its matching index and hashed assets. Invalidate/revalidate HTML cache as the host requires; do not delete the previous release's assets while restoring only an old index. Re-run HTTP and browser smoke, compare hashes, and record the incident, reverted commit and restored release.

No database or schema rollback exists. A reload resets the run because progress is held in memory; inform users of that limitation if communicating a rollback. This runbook has been reviewed and the local production artifact tested, but no live host or rollback was exercised during the repository review.
