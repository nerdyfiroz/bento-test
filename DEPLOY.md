# Deploying BentoFlow to Cloudflare Pages

## What went wrong on 2026-11-30

The Next.js build itself succeeded (`✓ Compiled successfully`, 119 kB, static).
The deploy step failed afterwards:

```
npx wrangler deploy
→ OpenNext Cloudflare adapter migrate
→ bunx opennextjs-cloudflare build
→ workerd/util/sqlite.c++:918: SQLite failed; database is locked: SQLITE_BUSY
→ MiniflareCoreError [ERR_RUNTIME_FAILURE]: The Workers runtime failed to start
```

That failure is **not in the app code**. It is in the OpenNext/workerd
build that `wrangler deploy` auto-configured. This app does not need a
Worker at all: it is one fully static client page (no API routes, no ISR,
no server actions, no `next/image`).

## The fix (already in this repo)

`next.config.ts` now sets:

```ts
output: "export",
```

`npm run build` therefore writes plain static files to `out/` (`index.html`
plus `_next/` assets). No OpenNext, no workerd, no Miniflare SQLite — so
that failure cannot happen again.

## Cloudflare Pages settings to use

In the Cloudflare dashboard, for the `bento-test` Pages project, set:

- **Framework preset:** None (or Next.js Static HTML Export)
- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Deploy command:** (remove it — do **not** use `npx wrangler deploy`)

Then redeploy (or push a new commit — a push to `main` triggers a build).

Update 2026-12-26: the repo now ships a `wrangler.jsonc` that points
Wrangler at the static `out/` assets. With that config present,
`npx wrangler deploy` uploads the static files as-is instead of
auto-detecting Next.js and running the OpenNext migration, so the
Workers Builds flow (build `npm run build`, deploy
`npx wrangler deploy`) works without dashboard changes. Verified with
`wrangler deploy --dry-run` (39 asset files, no OpenNext). Still do
not add `open-next.config.ts` or `@opennextjs/cloudflare` — a static
export has no `.next/standalone` for OpenNext to bundle.

## Verify locally

```bash
npm install
npm run build   # must create out/index.html
npx serve out   # or: python3 -m http.server 8000 -d out
# open http://localhost:8000 — dashboard must render with stats, chart, projects
```
