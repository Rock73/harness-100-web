# harness-100-web

Korean-first curated catalog for [revfactory/harness-100](https://github.com/revfactory/harness-100) — 100 production-grade Claude Code agent·skill harnesses. Static Astro site with a companion npm CLI.

## Stack

Astro 4 · React 18 · Tailwind CSS · TypeScript · Vitest · Playwright · Pagefind · pnpm · Node 20+

## Develop

```bash
# First clone — pull the submodule
git submodule update --init --recursive

pnpm install
pnpm run parse     # parse harness-100/ → src/content/harness/ + public/data/harnesses.json
pnpm run dev       # http://localhost:4321 (Pagefind search disabled in dev)
```

## Build

```bash
pnpm run build     # parse + astro build + pagefind index
pnpm run preview   # serves dist/ with full search
```

## Test

```bash
pnpm test          # vitest — parser + collection loader unit tests
pnpm run typecheck # astro check + tsc --noEmit
pnpm run e2e       # playwright smoke tests (requires `pnpm run build` first)
```

## CLI (companion package)

`cli/` is a separate npm package that lets users install harnesses without leaving their terminal:

```bash
npx harness-100 add 46-product-manager
```

To develop the CLI:

```bash
cd cli
pnpm install
pnpm test
pnpm run build
```

See `cli/README.md` for usage.

## Deploy

See `DEPLOY.md`.

## Updating harness-100

```bash
cd harness-100 && git pull origin main && cd ..
git add harness-100
git commit -m "chore: bump harness-100 submodule"
pnpm run parse
```

Or wait for the daily `.github/workflows/sync-harness-100.yml` to open a PR automatically.

## Layout

- `src/scripts/parse-harness.ts` — reads `harness-100/` submodule, emits typed JSON to `src/content/harness/` + flat `public/data/harnesses.json` for the CLI
- `src/scripts/domain-map.ts` — harness number → domain lookup
- `src/scripts/load-collections.ts` — reads `src/data/collections/*.yaml` for curated bundles
- `src/content/config.ts` — Zod schema for harness entries
- `src/data/collections/*.yaml` — hand-curated harness bundles
- `src/pages/` — Astro routes:
  - `index.astro` — root redirect → `/ko/`
  - `[lang]/index.astro` — hybrid home (hero + collections + domains + recent)
  - `[lang]/browse.astro` — full catalog grid
  - `[lang]/harness/[id].astro` — detail page with tabs
  - `[lang]/collections/index.astro` — collections list
  - `[lang]/collections/[slug].astro` — collection detail
  - `[lang]/domain/[domain].astro` — domain filter
  - `[lang]/favorites.astro` — localStorage-backed favorites
  - `about.astro`
- `src/components/` — BaseLayout, HarnessCard, DomainBadge, CollectionCard, TabNav, MarkdownRenderer, CopyCommandButton (React), SearchBar (React), FavoriteToggle (React)
- `src/layouts/BaseLayout.astro` — shared page chrome with search bar + nav
- `cli/` — standalone npm package (`harness-100`) for `npx harness-100 add <id>`
- `e2e/` — Playwright smoke tests
- `.github/workflows/` — CI, deploy, daily submodule sync

## Positioning

한국어 우선 큐레이션 레시피북. 포지셔닝 근거는 `../docs/superpowers/specs/2026-04-14-harness-100-web-design.md` (섹션 1 + 섹션 12 Amendments Log).
