# Release notes

[Writing guide and schema](../.agents/skills/write-changelog/SKILL.md) · [Examples](../.agents/skills/write-changelog/examples.md)

## With a change

Add one `entries/YYYYMMDD-<slug>.md` per user outcome to the same PR. Use the
creation date in UTC. Leave internal work out. CI rejects changes to entries
already on main. For later corrections and retractions, append a new record
referring to the previous ID.

Omit `platforms` for the shared editor. Only list exceptions, for example
`platforms: [web]`, `platforms: [mac, windows]`, or `platforms: [mac]`.
Keep corrections within the scope of the original entry.

Write and review the localized sentences with the implementation. CI checks
the format and append-only history. Each release selects the applicable entries
and combines the reviewed sentences verbatim. Missing entries produce no text.
No model access or permission to push to PR branches is needed.

## Historical Web entries

The one-time import covers the [first commit](https://github.com/ryohey/signal/commit/e29d85506c41877aa901deb730bdffb7afa21a96)
through [the last change before the live feed](https://github.com/ryohey/signal/commit/a143e013).
The earliest verified successful Vercel production deployment was
[2020-09-26](https://api.github.com/repos/ryohey/signal/deployments/272996983/statuses).
Earlier development is summarized by what was usable in that build.

Only imported originals have `backfill: true` and `platforms: [web]`. Their
filename date is the earliest confirmed successful production date in UTC
for the documented outcome. Sources identify the implementing commits,
the deployed revision when different, and its deployment status. A failed
deployment does not establish availability. Two 2021 deployments used
alternate merge commits with identical trees.

These entries appear in the public feed but do not increase the editor's
notification count. Desktop history for pre-automation releases lives
[on the landing site](https://github.com/ryohey/signal-landing/tree/main/changelog)
and never enters a new release or store submission. Append corrections to
imported entries normally, without setting the flag again.

The one-time `desktop-import.json` lists the shared changes in the Web
import that were still pending on desktop after v0.5.0. The snapshot at each
Git ref reads its own list. Both stores reuse the original text and IDs
without changing the public Web feed. Leave the import frozen. New entries
use the default shared scope or their own explicit platform list.

## Consumers

- Cloudflare and Vercel run `node changelog/web.mjs`. The build resolves Web
  entries from the checkout and writes `/app-changelog.json` outside Workbox.
  Its `entries` array contains one object per change with `id`, `date`, `type`
  and localized `text`. The date is the original file's UTC date
  in `YYYY-MM-DD` format. Corrections keep the original date and ID.
  Only the deploy workflow compares the result with the previous public
  feed to decide whether to rebuild the site.
- The editor checks for updates through the browser's Service Worker API.
  A build timestamp in the precached bundle changes on every deployment,
  including those with no release notes. Workbox waits for explicit activation
  or for the old tabs to close. Only the requesting tab reloads. After the
  first visit, starting a newer build triggers a toast. It links to the Web
  list only if the non-imported Web entry count increased since the last seen build.
  Both numbers travel with the bundle so the editor never fetches the feed.
  Older builds without the new UI must first close and reopen to pick it up.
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
  The landing build groups Web entries by `date` (currently Monday through
  Sunday in UTC). English uses `/changelog/web` and `/changelog/desktop`.
  Other languages have a language prefix. Append an entry ID for a link
  that stays valid across changes in grouping.

## Verification

Run `node changelog/entries.test.mjs` and `node changelog/check.mjs origin/main`
from the repository root. The latter compares committed trees. On a checkout of
a release tag, `VERSION=1.2.3 node changelog/desktop.mjs mac 1.2.2` prints the
localized store text without submitting anything. Substitute `windows` or
`first` for a store without a published version. The `github` mode publishes
a release and is for CI only.
