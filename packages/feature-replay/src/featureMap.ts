import fs from "node:fs"
import path from "node:path"
import { type SongFile, songFileSchema } from "./song.ts"
import { isSeeStep, parseLog, type Step } from "./steps.ts"

// Reads the feature map from disk and checks the rules that keep it usable:
//
//   feature-map/README.md                          index: ID, feature, place
//   feature-map/songs/<song>.json                  songs that logs open
//   feature-map/<area>/<feature>/feature.md        the feature in words
//   feature-map/<area>/<feature>/<case>.jsonl      operation logs
//   feature-map/<area>/<feature>/<case>.desktop.ts scripts for the desktop app

const HEADINGS = ["## What it does", "## Ways in", "## Rules", "## Pitfalls"]
const SEGMENT = "[a-z0-9]+(?:-[a-z0-9]+)*"
const FEATURE_ID = new RegExp(`^${SEGMENT}/${SEGMENT}$`)
const CASE_ID = new RegExp(`^(${SEGMENT}/${SEGMENT})/(${SEGMENT})$`)

export type CaseId = { feature: string; name: string }

export const parseCaseId = (id: string): CaseId => {
  const match = CASE_ID.exec(id)
  if (match === null) {
    throw new Error(`"${id}" is not <area>/<feature>/<case> in kebab-case`)
  }
  return { feature: match[1], name: match[2] }
}

export const casePath = (mapDir: string, id: string) => {
  const { feature, name } = parseCaseId(id)
  return path.join(mapDir, feature, `${name}.jsonl`)
}

const listFiles = (mapDir: string, extension: string, filters: string[]) =>
  fs
    .globSync(`*/*/*${extension}`, {
      cwd: mapDir,
      exclude: (name) => name === "node_modules",
    })
    .map((file) => file.split(path.sep).join("/").slice(0, -extension.length))
    .filter(
      (id) =>
        filters.length === 0 ||
        filters.some((f) => id === f || id.startsWith(`${f}/`)),
    )
    .sort()

export const listCases = (mapDir: string, filters: string[] = []): string[] =>
  listFiles(mapDir, ".jsonl", filters)

export const listDesktopScripts = (
  mapDir: string,
  filters: string[] = [],
): string[] => listFiles(mapDir, ".desktop.ts", filters)

export const loadLog = (file: string): Step[] =>
  parseLog(fs.readFileSync(file, "utf8"))

export const loadSong = (mapDir: string, name: string): SongFile => {
  const file = path.join(mapDir, "songs", `${name}.json`)
  if (!fs.existsSync(file)) {
    throw new Error(`no such song: songs/${name}.json`)
  }
  return songFileSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")))
}

export const listIndexedFeatures = (readme: string): string[] =>
  [...readme.matchAll(/^\|\s*\[?`([^`]+)`/gm)].map((m) => m[1])

const sectionOf = (markdown: string, heading: string) => {
  const start = markdown.indexOf(`${heading}\n`)
  if (start < 0) {
    return ""
  }
  const body = markdown.slice(start + heading.length)
  const end = body.search(/\n## /)
  return end < 0 ? body : body.slice(0, end)
}

const bulletsOf = (section: string) =>
  section.split("\n").filter((line) => line.startsWith("- "))

const lintFeature = (
  mapDir: string,
  id: string,
  logs: readonly string[],
): string[] => {
  const problems: string[] = []
  const file = path.join(mapDir, id, "feature.md")
  if (!FEATURE_ID.test(id)) {
    return [`${id}: the ID is not <area>/<feature> in kebab-case`]
  }
  if (!fs.existsSync(file)) {
    return [`${id}: feature.md is missing`]
  }
  const markdown = fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n")
  for (const heading of HEADINGS) {
    if (!markdown.includes(`${heading}\n`)) {
      problems.push(`${id}: the heading "${heading}" is missing`)
    }
  }

  for (const bullet of bulletsOf(sectionOf(markdown, "## Ways in"))) {
    if (
      !bullet.includes("[unrecorded") &&
      !logs.some((log) => bullet.includes(`\`${log}\``))
    ) {
      problems.push(`${id}: no log for the way in "${bullet}"`)
    }
  }
  // names in backticks are logs, so a deleted log does not go unnoticed
  for (const heading of ["## Ways in", "## Rules"]) {
    for (const [, name] of sectionOf(markdown, heading).matchAll(
      /`([^`]+)`/g,
    )) {
      if (!logs.includes(name)) {
        problems.push(
          `${id}: there is no log \`${name}\` (words in backticks are names of logs here)`,
        )
      }
    }
  }
  for (const bullet of bulletsOf(sectionOf(markdown, "## Rules"))) {
    if (!/^- \[(observed|confirmed)\]/.test(bullet)) {
      problems.push(`${id}: neither [observed] nor [confirmed]: "${bullet}"`)
    }
  }
  for (const log of logs) {
    if (!markdown.includes(`\`${log}\``)) {
      problems.push(`${id}: feature.md does not mention the log \`${log}\``)
    }
  }
  return problems
}

const lintCase = (mapDir: string, id: string): string[] => {
  try {
    const steps = loadLog(casePath(mapDir, id))
    const [first] = steps
    if (first === undefined || isSeeStep(first) || first.do !== "open") {
      return [`${id}: does not start by opening a song`]
    }
    const last = steps[steps.length - 1]
    if (!isSeeStep(last)) {
      return [`${id}: does not end by checking the song`]
    }
    for (const step of steps) {
      if (!isSeeStep(step) && step.do === "open") {
        loadSong(mapDir, step.song)
      }
    }
    return []
  } catch (e) {
    return [`${id}: ${(e as Error).message}`]
  }
}

export const lintFeatureMap = (mapDir: string): string[] => {
  const indexed = listIndexedFeatures(
    fs.readFileSync(path.join(mapDir, "README.md"), "utf8"),
  )
  const cases = listCases(mapDir)
  const withLogs = new Map<string, string[]>()
  for (const { feature, name } of [...cases, ...listDesktopScripts(mapDir)].map(
    parseCaseId,
  )) {
    withLogs.set(feature, [...(withLogs.get(feature) ?? []), name])
  }

  return [
    ...indexed
      .filter((id, i) => indexed.indexOf(id) !== i)
      .map((id) => `README.md: ${id} is listed twice`),
    ...[...withLogs.keys()]
      .filter((id) => !indexed.includes(id))
      .map((id) => `README.md: ${id} is not listed`),
    // features may be listed before anyone has explored them
    ...[...withLogs].flatMap(([id, logs]) => lintFeature(mapDir, id, logs)),
    ...cases.flatMap((id) => lintCase(mapDir, id)),
  ]
}
