# Hosting

Serves signalmidi.app from Cloudflare Workers. Vercel still has the domain; until it moves, `vercel.json` and this
directory have to agree, which `src/routes.test.ts` checks.

## Entry Point

- `wrangler.jsonc`: the settings. The files are the `dist` of `pnpm build:app`.
- `public/_redirects`, `public/_headers`: the pages of this repository (`/edit`, `/auth`, `/connect`) and their headers.
- `src/routes.ts`: the paths that other sites answer: signal-landing (a Worker of its own, called through a
  service binding), signal-community and signal-backend.

## Responsibilities

- Files are served without running the Worker. Such requests are free and have no limit.
- The Worker runs for all other paths and forwards them. The free plan has 100,000 of these a day, and requests beyond
  that fail.

## Try it

```sh
pnpm build:app
pnpm --dir hosting preview
```

## Deploying

`.github/workflows/deploy.yml` builds in GitHub Actions and deploys `main` to production and pull requests to previews.
It needs these settings under Settings > Secrets and variables > Actions, and does nothing without
`CLOUDFLARE_ACCOUNT_ID`:

- Variables of the repository: `CLOUDFLARE_ACCOUNT_ID`, `SENTRY_DSN`, and the `FIREBASE_*` ones of `.env.example`
  except `FIREBASE_USE_PRODUCTION`
- Secret: `CLOUDFLARE_API_TOKEN`, from Cloudflare's token template "Edit Cloudflare Workers"

Vercel builds only `main` (`git.deploymentEnabled` in `vercel.json`), because each build costs money there. So both hosts
always have the same version, and the domain can go back to Vercel at any time.

## Before the domain moves

The assets of signal-landing (`/_next`) go through this Worker and count toward the 100,000 requests. When the domain
moves, give signal-landing the route `signalmidi.app/_next/*`, so that they do not.
