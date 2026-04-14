# harness-100-web

Static web catalog for [revfactory/harness-100](https://github.com/revfactory/harness-100). Korean-first curated Claude Code recipe book.

## Stack

Astro 4 · React 18 · Tailwind CSS · TypeScript · Vitest · pnpm · Node 20+

## Develop

```bash
# First clone — pull the submodule
git submodule update --init --recursive

pnpm install
pnpm run parse     # parse harness-100/ → src/content/harness/
pnpm run dev       # http://localhost:4321
```

## Build

```bash
pnpm run build     # runs parse + astro build → dist/
pnpm run preview   # serves dist/
```

## Test

```bash
pnpm test          # vitest (parser unit tests)
pnpm run typecheck # astro check + tsc --noEmit
```

## Updating harness-100

```bash
cd harness-100
git pull origin main
cd ..
git add harness-100
git commit -m "chore: bump harness-100 submodule"
pnpm run parse
```

## Layout

- `src/scripts/parse-harness.ts` — reads `harness-100/` submodule, emits JSON to `src/content/harness/`
- `src/scripts/domain-map.ts` — harness number → domain lookup
- `src/scripts/load-collections.ts` — reads `src/data/collections/*.yaml` for curated bundles
- `src/content/config.ts` — Zod schema for harness entries
- `src/data/collections/*.yaml` — hand-curated harness bundles
- `src/pages/` — Astro routes:
  - `index.astro` — root redirect → `/ko/`
  - `[lang]/index.astro` — hybrid home (hero + collections + domains + recent)
  - `[lang]/browse.astro` — full catalog grid
  - `[lang]/harness/[id].astro` — detail page with Overview/Agents/Skills/CLAUDE.md tabs
  - `about.astro`
- `src/components/` — BaseLayout, HarnessCard, DomainBadge, CollectionCard, TabNav, MarkdownRenderer, CopyCommandPlaceholder
- `src/layouts/BaseLayout.astro` — shared page chrome with header nav

## Spec & Plans

- Spec: `../docs/superpowers/specs/2026-04-14-harness-100-web-design.md`
- Plans: `../docs/superpowers/plans/2026-04-14-harness-100-web-foundation.md` (Plan 1 of 4)
