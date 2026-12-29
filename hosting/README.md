# Hosting

Serves signalmidi.app from Cloudflare Workers. Vercel stays ready to take over for some time; until it is gone,
`vercel.json` and this directory have to agree, which `src/routes.test.ts` checks.

## Entry Point

- `wrangler.jsonc`: the settings. The files are the `dist` of `pnpm build:app`.
- `public/_redirects`, `public/_headers`: the pages of this repository (`/edit`, `/auth`, `/connect`) and their headers.
- `src/routes.ts`: the paths that other sites answer: signal-landing (a Worker of its own, called through a
  service binding), signal-community and signal-backend.

## Responsibilities

- Files are served without running the Worker. Such requests are free and have no limit. `/assets/soundfonts` relies on
  this, so do not set `run_worker_first` for it. A file can have at most 25 MiB.
- The Worker runs for all other paths and forwards them. The free plan has 100,000 of these a day.

## Try it

```sh
pnpm build:app
pnpm --dir hosting preview
```

## Deploying

`.github/workflows/deploy.yml` builds in GitHub Actions and deploys `main` to production and pull requests to previews.
The URL of the preview is in a comment on the pull request, which each push updates.
It needs these settings under Settings > Secrets and variables > Actions, and does nothing without
`CLOUDFLARE_ACCOUNT_ID`:

- Variables of the repository: `CLOUDFLARE_ACCOUNT_ID`, `SENTRY_DSN`, and the `FIREBASE_*` ones of `.env.example`
  except `FIREBASE_USE_PRODUCTION`
- Secret: `CLOUDFLARE_API_TOKEN`, from Cloudflare's token template "Edit Cloudflare Workers"
- Secret, optional: `SENTRY_AUTH_TOKEN`, an organization token of Sentry. With it, each deployment of `main` becomes a
  release in Sentry. Together with the GitHub integration of Sentry, "Fixes SIGNAL-123" in the description of a pull
  request then resolves that issue when the pull request is deployed.

Vercel builds only `main` (`git.deploymentEnabled` in `vercel.json`), because each build costs money there. So both hosts
always have the same version, and the domain can go back to Vercel at any time.

## Switching between the hosts

The DNS record `A signalmidi.app` in the Cloudflare dashboard points at Vercel (216.198.79.1). Its proxy status decides who
answers:

- **Proxied** (orange cloud): the route in `wrangler.jsonc` applies, and the Worker answers.
- **DNS only** (gray cloud): Vercel answers.

Changes take up to five minutes, the time that the record is kept in caches. Before turning the proxy on, the universal
certificate has to be active (SSL/TLS > Edge Certificates), because browsers open .app domains only with HTTPS.

The assets of signal-landing (`/_next`) have a more specific route to its own Worker, so that they do not count toward the
100,000 requests a day. With the failure mode "Fail open" of a route, Vercel answers requests beyond that number.
