import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { parse } from "yaml"

export const platforms = ["web", "mac", "windows"]
export const locales = ["en", "ja", "fr", "zh-Hans", "zh-Hant"]
const kinds = ["feature", "improvement", "fix"]
const directory = "changelog/entries/"
export const desktopImport = "changelog/desktop-import.json"
const idPattern = /^\d{8}-[a-z0-9]+(?:-[a-z0-9]+)*$/

function entryDate(id) {
  assert(idPattern.test(id), id)
  const date = id.slice(0, 8).replace(/(....)(..)(..)/, "$1-$2-$3")
  assert.equal(new Date(date).toISOString().slice(0, 10), date)
  return date
}

export function parseEntry(id, source) {
  entryDate(id)
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(
    source.replaceAll("\r\n", "\n"),
  )
  assert(match, id)
  const data = parse(match[1], { maxAliasCount: 0 })
  assert.equal(data.id, id)
  assert(
    Object.keys(data).every((k) =>
      [
        "id",
        "type",
        "platforms",
        "sources",
        "supersedes",
        "retracts",
        "backfill",
      ].includes(k),
    ),
    id,
  )
  // Shared editor changes are the default. An explicit list narrows the scope.
  if (!("platforms" in data)) data.platforms = [...platforms]
  assert(
    Array.isArray(data.platforms) &&
      data.platforms.length &&
      new Set(data.platforms).size === data.platforms.length &&
      data.platforms.every((p) => platforms.includes(p)),
    id,
  )
  assert(
    Array.isArray(data.sources) &&
      data.sources.length &&
      data.sources.every((s) => typeof s === "string" && s.trim()),
    id,
  )
  for (const key of ["retracts", "supersedes"]) {
    if (key in data)
      assert(typeof data[key] === "string" && idPattern.test(data[key]), id)
  }
  // Historical originals describe Web deployments. See includeDesktopImport.
  if ("backfill" in data) {
    assert.equal(data.backfill, true, id)
    assert.deepEqual(data.platforms, ["web"], id)
    assert(!data.retracts && !data.supersedes, id)
  }
  const text = {}
  if (data.retracts) {
    assert(!data.supersedes && !match[2].trim(), id)
  } else {
    assert(kinds.includes(data.type), id)
    for (const section of match[2].trim().split(/\n(?=## )/)) {
      const parts = /^## ([a-zA-Z-]+)\n+([^\n]+)$/.exec(section.trim())
      assert(parts && locales.includes(parts[1]) && !text[parts[1]], id)
      const line = parts[2].trim()
      assert(
        line && !/^(?:[-*#>] |\d+\. )|!\[|[<>]|https?:|@[\w-]+/.test(line),
        id,
      )
      text[parts[1]] = line
    }
    assert(text.en && text.ja, id)
  }
  return { ...data, text }
}

export function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  }).trimEnd()
}

export function snapshot(ref) {
  if (!ref) return []
  const commit = git(
    "rev-parse",
    "--verify",
    "--end-of-options",
    ref + "^{commit}",
  )
  const paths = git(
    "ls-tree",
    "-r",
    "--name-only",
    commit,
    "--",
    directory,
    desktopImport,
  )
    .split("\n")
    .filter(Boolean)
  const entries = paths
    .filter((path) => path !== desktopImport)
    .map((path) => {
      assert(path.endsWith(".md"), path)
      return parseEntry(
        path.slice(directory.length, -3),
        git("show", commit + ":" + path),
      )
    })
  if (!paths.includes(desktopImport)) return entries
  return includeDesktopImport(
    entries,
    JSON.parse(git("show", commit + ":" + desktopImport)),
  )
}

// Shared features that reached Web before the first automated desktop notes.
// Use the original ID and translations, and only at refs containing the import.
export function includeDesktopImport(entries, ids) {
  assert(Array.isArray(ids))
  const pending = new Set(ids)
  assert.equal(pending.size, ids.length, "Duplicate desktop import")
  const result = entries.map((entry) => {
    if (!pending.delete(entry.id)) return entry
    assert(entry.backfill, entry.id + " is not a historical Web entry")
    return { ...entry, platforms: [...platforms] }
  })
  assert.equal(
    pending.size,
    0,
    "Unknown desktop import: " + [...pending].join(", "),
  )
  return result
}

// Track the original ID through wording changes, independently per platform.
export function resolve(entries, platform) {
  const records = new Map()
  const next = new Map()
  for (const entry of entries.filter((e) => e.platforms.includes(platform))) {
    assert(!records.has(entry.id), entry.id)
    records.set(entry.id, entry)
    const prior = entry.supersedes ?? entry.retracts
    if (prior) {
      assert(!next.has(prior), "Competing replacements for " + prior)
      next.set(prior, entry)
    }
  }
  const result = new Map()
  let count = 0
  for (const root of records.values()) {
    if (root.supersedes || root.retracts) continue
    let latest = root
    count++
    while (next.has(latest.id)) {
      assert(!latest.retracts, latest.id)
      latest = next.get(latest.id)
      count++
    }
    result.set(root.id, latest)
  }
  assert.equal(
    count,
    records.size,
    "Missing or cyclic reference for " + platform,
  )
  return result
}

function byKind(a, b) {
  return (
    kinds.indexOf(a.type) - kinds.indexOf(b.type) || a.id.localeCompare(b.id)
  )
}

export function changes(before, after, platform) {
  const prior = resolve(before, platform)
  return [...resolve(after, platform)]
    .filter(([id, e]) => !prior.has(id) && !e.retracts)
    .map(([id, e]) => ({ id, type: e.type, text: e.text }))
    .sort(byKind)
}

// Keep the original date and ID when a later record corrects the wording.
export function webEntries(records) {
  return changes([], records, "web").map((item) => ({
    ...item,
    date: entryDate(item.id),
  }))
}

// Corrections keep the original ID, including corrections to archived text.
export function webHistory(records) {
  const entries = webEntries(records)
  const imported = new Set(records.filter((r) => r.backfill).map((r) => r.id))
  const count = entries.filter((e) => !imported.has(e.id)).length
  return { entries, count }
}

export function bullets(items, language) {
  return items
    .map((item) => "- " + (item.text[language] ?? item.text.en))
    .join("\n")
}

// Preserve complete bullets in their normal order. The public release always
// has the full list. A store can lag by more than one desktop release.
export function storeNotes(items, platform, language) {
  const limit = platform === "mac" ? 4000 : 1500
  const full = bullets(items, language)
  if (full.length <= limit) return full
  const label = {
    en: "All desktop updates",
    ja: "デスクトップ版の更新履歴",
    fr: "Toutes les mises à jour de la version de bureau",
    "zh-Hans": "桌面版更新日志",
    "zh-Hant": "桌面版更新記錄",
  }[language]
  const prefix = language === "en" ? "" : "/" + language.toLowerCase()
  const link =
    label + "\nhttps://signalmidi.app" + prefix + "/changelog/desktop"
  const lines = []
  let remaining = limit - link.length - 2
  for (const line of full.split("\n")) {
    if (line.length > remaining) break
    lines.push(line)
    remaining -= line.length + 1
  }
  assert(lines.length, "Shorten the first " + language + " release note")
  return lines.join("\n") + "\n\n" + link
}

export function desktopNotes(before, after) {
  const items = new Map()
  for (const platform of ["mac", "windows"]) {
    for (const item of changes(before, after, platform)) {
      const key = JSON.stringify([item.id, item.text])
      const previous = items.get(key)
      items.set(key, {
        ...item,
        label: previous ? "" : platform === "mac" ? "macOS" : "Windows",
      })
    }
  }
  if (!items.size) return ""
  const labels = {
    en: "English",
    ja: "日本語",
    fr: "Français",
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
  }
  const ordered = [...items.values()].sort(byKind)
  // Preserve the entry permalinks without showing IDs in the release notes.
  const ids = ordered.map((item) => item.id).join(" ")
  const body = locales
    .map((lang) => {
      const lines = ordered.map(
        ({ label, text }) =>
          "- " + (label ? "(" + label + ") " : "") + (text[lang] ?? text.en),
      )
      return ["## " + labels[lang], "", ...lines].join("\n")
    })
    .join("\n\n")
  return body + "\n\n<!-- signal-entries: " + ids + " -->"
}
