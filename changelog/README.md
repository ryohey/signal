# Release notes

[Writing guide and schema](../.agents/skills/write-changelog/SKILL.md) · [Examples](../.agents/skills/write-changelog/examples.md)

## With a change

Add one `entries/YYYYMMDD-<slug>.md` per user outcome to the same PR. Use the
creation date in UTC. Leave internal work out. CI rejects changes to entries
already on main. For later corrections and retractions, append a new record
referring to the previous ID.

For a ready, same-repository PR without entries, Write changelog uses GitHub
Models with the repository token to propose five translations and commit them
to the PR head. The base branch supplies the code and writing guide. The job
only reads PR data, never runs PR code, and uses a compare-and-set commit.
It skips forks, drafts and Dependabot. The repository must allow Models
inference and Actions writes to the source branch. No personal API key is
needed. Check the generated text with the PR, especially after additional
pushes. A PR that already includes notes owns its text. The workflow will not
overwrite it. For an ambiguous change, unavailable model or exhausted quota,
add the entries with the writing skill. GitHub can suppress downstream workflows
on token-authored commits. If checks are required on a new head, push any
editorial changes normally or reopen the PR to trigger checks.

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
  release and omits empty lists. The headings in `desktopNotes` also delimit
  languages for signal-landing. Earlier GitHub Releases remain snapshots.
- [Store submissions](../electron/RELEASE.md) use separate live versions. Keep
  the corresponding tags available. Retries against the same tag and live
  version are deterministic. Once the store advances, its new live version is
  the new baseline. Avoid concurrent submissions.
- signal-landing reads the feed and the public GitHub API on separate pages.
  English uses `/changelog/web` and `/changelog/desktop`, other languages have
  a language prefix. Both pages need the editor and landing routes on the
  same production domain.

## Verification

Run `node changelog/entries.test.mjs` and `node changelog/check.mjs origin/main`
from the repository root. The latter compares committed trees. On a checkout of
a release tag, `VERSION=1.2.3 node changelog/desktop.mjs mac 1.2.2` prints the
localized store text without submitting anything. Substitute `windows` or
`first` for a store without a published version. The `github` mode publishes
a release and is for CI only.
