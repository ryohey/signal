# Release notes

[Writing guide and schema](../.agents/skills/write-changelog/SKILL.md) · [Examples](../.agents/skills/write-changelog/examples.md)

## With a change

Add one `entries/YYYYMMDD-<slug>.md` per user outcome to the same PR. Use the
creation date in UTC. Leave internal work out. CI rejects changes to entries
already on main. For later corrections and retractions, append a new record
referring to the previous ID.

Write and review the localized sentences with the implementation. CI checks
the format and append-only history. Each release selects the applicable entries
and combines the reviewed sentences verbatim. Missing entries produce no text.
No model access or permission to push to PR branches is needed.

## Consumers

- Cloudflare and Vercel run `node changelog/web.mjs`. On production builds it
  reads the previous public feed (404 on first deploy), groups new Web changes
  by UTC Monday and builds the app with the latest nonempty week. The feed
  ships at `/edit-changelog.json` alongside that build, outside Workbox. Failed
  builds and previews cannot advance the production feed. No write to main.
- The editor checks for updates through the browser's Service Worker API.
  Workbox waits for explicit activation or for the old tabs to close. Only the
  requesting tab reloads. The toast compares the running week's ID to the
  highest seen on this device. Older builds without the new UI must first
  close and reopen to pick it up.
- For a tested desktop tag the separate notes job creates a text-only GitHub
  Release. It compares published, stable ancestor tags, skips an existing
  release and omits empty lists. The headings delimit languages. A hidden
  comment maps each bullet to its original entry ID for permanent links. Earlier GitHub Releases remain snapshots.
- [Store submissions](../electron/RELEASE.md) use separate live versions. Keep
  the corresponding tags available. Retries against the same tag and live
  version are deterministic. Once the store advances, its new live version is
  the new baseline. Avoid concurrent submissions.
- After a production feed change or a newly published desktop release,
  `rebuild-landing.yml` checks out the public main branch of signal-landing and
  publishes its static build with the existing Cloudflare credentials. The
  token needs access to both Workers on that account. The hourly landing
  build also picks up missed updates. Readers make no calls to either API.
  English uses `/changelog/web` and `/changelog/desktop`, other languages have
  a language prefix. Append a week, version or entry ID for a permalink.

## Verification

Run `node changelog/entries.test.mjs` and `node changelog/check.mjs origin/main`
from the repository root. The latter compares committed trees. On a checkout of
a release tag, `VERSION=1.2.3 node changelog/desktop.mjs mac 1.2.2` prints the
localized store text without submitting anything. Substitute `windows` or
`first` for a store without a published version. The `github` mode publishes
a release and is for CI only.
