# Release notes

When implementing a user-visible change, use the [write-changelog skill](.agents/skills/write-changelog/SKILL.md)
and include the localized entry in the same PR. Write the five site languages
(`ja`, `en`, `fr`, `zh-Hans`, `zh-Hant`) while the implementation context is fresh.
Omit `platforms` for shared changes. List platforms only for exceptions.
Keep existing entries on main immutable. Skip internal-only changes, including
refactors and tests that do not change what a musician can do.

CI validates entries. Release jobs only select and combine the reviewed text.
