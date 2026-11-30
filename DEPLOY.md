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

Do **not** run `wrangler deploy` for this project: that is what triggers
the OpenNext migration (`wrangler.jsonc`, `open-next.config.ts`,
`@opennextjs/cloudflare`) and the workerd failure. If Cloudflare ever
re-adds those files during a deploy, delete them from the repo and
re-check the settings above.

## Verify locally

```bash
npm install
npm run build   # must create out/index.html
npx serve out   # or: python3 -m http.server 8000 -d out
# open http://localhost:8000 — dashboard must render with stats, chart, projects
```
