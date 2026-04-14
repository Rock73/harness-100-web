# Deploying harness-100-web

This project is a static site. All deployment paths are manual one-time setup.

## Cloudflare Pages (recommended)

1. Push this repo to GitHub
2. In Cloudflare dashboard: Workers & Pages → Create → Connect to Git → pick this repo
3. Build settings:
   - Build command: `pnpm run build`
   - Build output directory: `dist`
   - Root directory: `/`
   - Environment variables: `NODE_VERSION=20`
4. Save & Deploy

### Automated deploys via GitHub Actions

`.github/workflows/deploy.yml` uses `cloudflare/pages-action@v1`. To enable:

1. Get a Cloudflare API token: https://dash.cloudflare.com/profile/api-tokens (template: "Edit Cloudflare Workers")
2. Get your account ID from the right sidebar of any Cloudflare dashboard page
3. In GitHub repo Settings → Secrets and variables → Actions, add:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. Push to main — deploy runs automatically

## Alternative: GitHub Pages

```bash
pnpm run build
# copy dist/ contents to gh-pages branch
```

## Alternative: Netlify / Vercel

Both auto-detect Astro. Use:
- Build command: `pnpm run build`
- Publish directory: `dist`

## Publishing the companion CLI

The `cli/` subfolder is a standalone npm package that makes `npx harness-100 add X` work.

1. After deploy, verify `https://YOUR-DOMAIN/data/harnesses.json` returns the flat index
2. Update `cli/src/index.ts` `INDEX_URL` constant if your domain differs from `harness-100.pages.dev`
3. Bump version in `cli/package.json`
4. `cd cli && pnpm run build`
5. `cd cli && npm publish` (requires npm login with publish rights to the `harness-100` name — the name may already be taken; if so, rename to e.g. `@youruser/harness-100` and update web copy commands)

## Analytics (optional)

To add Plausible:

1. Self-host or use plausible.io
2. Add to `src/layouts/BaseLayout.astro` `<head>`:
   ```html
   <script defer data-domain="YOUR-DOMAIN" src="https://plausible.io/js/script.js"></script>
   ```
3. Track copy events via `window.plausible('harness_copy', { props: { id }})` in `CopyCommandButton.tsx`
