import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { parse } from "yaml"

export const platforms = ["web", "mac", "windows"]
export const locales = ["en", "ja", "fr", "zh-Hans", "zh-Hant"]
const kinds = ["feature", "improvement", "fix"]
const directory = "changelog/entries/"
const idPattern = /^\d{8}-[a-z0-9]+(?:-[a-z0-9]+)*$/

export function parseEntry(id, source) {
  assert(idPattern.test(id), id)
  const date = id.slice(0, 8).replace(/(....)(..)(..)/, "$1-$2-$3")
  assert.equal(new Date(date).toISOString().slice(0, 10), date)
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(
    source.replaceAll("\r\n", "\n"),
  )
  assert(match, id)
  const data = parse(match[1], { maxAliasCount: 0 })
  assert.equal(data.id, id)
  assert(
    Object.keys(data).every((k) =>
      ["id", "type", "platforms", "sources", "supersedes", "retracts"].includes(
        k,
      ),
    ),
    id,
  )
  assert(
    Array.isArray(data.platforms) &&
      data.platforms.length &&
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
  const paths = git("ls-tree", "-r", "--name-only", commit, "--", directory)
    .split("\n")
    .filter(Boolean)
  return paths.map((path) => {
    assert(path.endsWith(".md"), path)
    return parseEntry(
      path.slice(directory.length, -3),
      git("show", commit + ":" + path),
    )
  })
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

export function monday(date) {
  const day = new Date(date)
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7))
  return day.toISOString().slice(0, 10)
}

// A successful deployment publishes its own history atomically with the editor.
// Rebuilding a failed deploy reads the same previous history.
export function webWeeks(previous, entries, date) {
  const current = resolve(entries, "web")
  const seen = new Set()
  const weeks = previous.map(({ week, items }) => {
    assert(monday(week) === week && items.length)
    return {
      week,
      items: items
        .map((item) => {
          const entry = current.get(item.id)
          assert(
            entry && !seen.has(item.id),
            "Stale deployment or duplicate entry: " + item.id,
          )
          seen.add(item.id)
          return entry.retracts
            ? item
            : { id: item.id, type: entry.type, text: entry.text }
        })
        .sort(byKind),
    }
  })
  const additions = changes([], entries, "web").filter(
    (item) => !seen.has(item.id),
  )
  if (additions.length) {
    const week = monday(date)
    if (weeks[0]?.week !== week) weeks.unshift({ week, items: [] })
    weeks[0].items.push(...additions)
    weeks[0].items.sort(byKind)
  }
  return weeks
}

export function bullets(items, language) {
  return items
    .map((item) => "- " + (item.text[language] ?? item.text.en))
    .join("\n")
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
