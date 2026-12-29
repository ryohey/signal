# Hosting

Serves the editor on signalmidi.app from the Cloudflare Worker `signal-app`. The Workers `signal-community` and
`signal-landing`, in repositories of the same names, serve the other pages. Vercel stays ready to take over for some time; until it is gone,
`vercel.json` and this directory have to agree, which `src/routes.test.ts` checks.

## Entry Point

- `wrangler.jsonc`: the settings. The files are the `dist` of `pnpm build:app`.
- `public/_redirects`, `public/_headers`: the pages of this repository (`/edit`, `/auth`, `/connect`) and their headers.
- `src/routes.ts`: the paths that signal-backend answers, for ChatGPT and Claude.
- `scripts/checkRoutes.mts`: fails the deployment when a file of the build has no route.

## Responsibilities

- Files are served without running the Worker. Such requests are free and have no limit. `/assets/soundfonts` relies on
  this, so do not set `run_worker_first` for it. A file can have at most 25 MiB.
- The Worker runs for the other paths and forwards them to signal-backend. These requests are billed.
- Each Worker has only the routes of its own pages, and they do not call each other. signal-landing has
  `signalmidi.app/*`, so it answers everything without a more specific route. A new file or page of the editor needs a
  route here.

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

- **Proxied** (orange cloud): the routes of the three Workers apply.
- **DNS only** (gray cloud): Vercel answers.

Changes take up to five minutes, the time that the record is kept in caches. Before turning the proxy on, the universal
certificate has to be active (SSL/TLS > Edge Certificates), because browsers open .app domains only with HTTPS.
