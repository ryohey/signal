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

- Cloudflare and Vercel run `node changelog/web.mjs`. The build resolves Web
  entries from the checkout and writes `/app-changelog.json` outside Workbox.
  Its `entries` array contains one object per change with `id`, `date`, `type`
  and localized `text`. The date is the original file's UTC creation date
  in `YYYY-MM-DD` format. Corrections keep the original date and ID.
  Only the deploy workflow compares the result with the previous public
  feed to decide whether to rebuild the site.
- The editor checks for updates through the browser's Service Worker API.
  A build timestamp in the precached bundle changes on every deployment,
  including those with no release notes. Workbox waits for explicit activation
  or for the old tabs to close. Only the requesting tab reloads. After the
  first visit, starting a newer build triggers a toast. It links to the Web
  list only if the Web entry count increased since the last seen build.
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
