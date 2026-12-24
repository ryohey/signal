import fs from "node:fs"
import path from "node:path"
import { parseArgs } from "node:util"
import type { Browser } from "playwright"
import { runDesktopScripts } from "./desktop/run.ts"
import {
  casePath,
  lintFeatureMap,
  listCases,
  loadLog,
  loadSong,
  parseCaseId,
} from "./featureMap.ts"
import {
  createRandom,
  explore,
  type Finding,
  isPlaybackScroll,
  isRepeated,
  type Outcome,
  operationsOf,
  type Pair,
  poolOf,
  repeat,
  shrink,
  startsFrom,
} from "./fuzz.ts"
import {
  compareTraces,
  findUncheckedSteps,
  launchBrowser,
  type ReplayOptions,
  type ReplayResult,
  replay,
} from "./replay.ts"
import { observe } from "./see.ts"
import { diffSongStates } from "./song.ts"
import {
  formatLog,
  isSeeStep,
  needsCloud,
  parseStep,
  SEE_KINDS,
  type SeeKind,
  type SeeStep,
  type Step,
} from "./steps.ts"
import {
  BASELINE,
  buildTarget,
  findTarget,
  listTargets,
  serveTarget,
  type Target,
} from "./targets.ts"

const USAGE = `Usage: pnpm replay <command>

Builds under test
  build <target> [--ref <ref>]   build main, store, or any ref
  targets                        list the builds

Recording a log (<case> is <area>/<feature>/<case>)
  do <case> '<step>'...          perform steps and add them to the draft
  see <case> <kind> [--track <name>] [--text <text>] [--velocity]
                                 record what is there now
  see <case> value '{"on":…}'    record what a button or field shows
  see <case> color '{"on":…}'    record the colour that is drawn there
  look <case>                    take a screenshot of where the draft is
  show <case>                    print the draft
  undo <case>                    drop the last step of the draft
  discard <case>                 delete the draft
  edit <case>                    start a draft from the saved log
  save <case>                    verify the draft and put it in the feature map

Checking
  lint                           check the feature map without a browser
  check [<id>...] [--target <target>]... [--times <n>]
                                 replay logs and compare with ${BASELINE}
  status                         check everything and write status.md
  desktop [<id>...]              run the scripts for the packaged desktop app
  fuzz [<id>...] [--target <target>] [--minutes <n>] [--seed <n>]
                                 go on from the logs with random operations
                                 until ${BASELINE} and the target differ

do, see, look and save use ${BASELINE} unless --target is given.`

const root = path.resolve(import.meta.dirname, "../../..")
const mapDir = path.join(root, "feature-map")
const workDir = path.join(root, ".replay")
const CONCURRENCY = 4
const SAVE_TIMES = 3

const { values: options, positionals } = parseArgs({
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  allowPositionals: true,
  options: {
    ref: { type: "string" },
    target: { type: "string", multiple: true },
    track: { type: "string" },
    text: { type: "string" },
    velocity: { type: "boolean", default: false },
    minutes: { type: "string", default: "10" },
    seed: { type: "string", default: "1" },
    times: { type: "string", default: "1" },
    help: { type: "boolean", short: "h" },
  },
})
const [command, ...args] = positionals

const requireTarget = (name: string): Target => {
  const target = findTarget(workDir, name)
  if (target === null) {
    throw new Error(`"${name}" is not built. Run: pnpm replay build ${name}`)
  }
  return target
}

const requireCase = (): string => {
  const [id] = args
  if (id === undefined) {
    throw new Error("which case? <area>/<feature>/<case>")
  }
  parseCaseId(id)
  return id
}

const draftPath = (id: string) => casePath(path.join(workDir, "drafts"), id)

const readDraft = (id: string): Step[] =>
  fs.existsSync(draftPath(id)) ? loadLog(draftPath(id)) : []

const writeLog = (file: string, steps: readonly Step[]) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, formatLog(steps))
}

type Run = (
  steps: readonly Step[],
  extra?: Pick<ReplayOptions, "screenshotPath" | "observe">,
) => Promise<ReplayResult>

const createLimiter = (limit: number) => {
  let running = 0
  const waiting: (() => void)[] = []
  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (running >= limit) {
      await new Promise<void>((resolve) => waiting.push(resolve))
    }
    running++
    try {
      return await task()
    } finally {
      running--
      waiting.shift()?.()
    }
  }
}

const EMULATORS = ["http://127.0.0.1:9099", "http://127.0.0.1:8080"]

const isCloudRunning = async () => {
  const answers = await Promise.allSettled(EMULATORS.map((url) => fetch(url)))
  return answers.every(({ status }) => status === "fulfilled")
}

const requireCloudFor = async (steps: readonly Step[]) => {
  if (needsCloud(steps) && !(await isCloudRunning())) {
    throw new Error(
      "this needs the Firebase emulators, see Cloud in feature-map/README.md",
    )
  }
}

const withBrowser = async <T>(
  task: (runOn: (target: Target) => Promise<Run>) => Promise<T>,
): Promise<T> => {
  const browser: Browser = await launchBrowser()
  const limit = createLimiter(CONCURRENCY)
  const servers = new Map<string, ReturnType<typeof serveTarget>>()
  const runOn = async (target: Target): Promise<Run> => {
    const server = servers.get(target.name) ?? serveTarget(target)
    servers.set(target.name, server)
    const { url } = await server
    return (steps, extra = {}) =>
      limit(() =>
        replay(browser, steps, {
          url,
          loadSong: (name) => loadSong(mapDir, name),
          ...extra,
        }),
      )
  }
  try {
    return await task(runOn)
  } finally {
    await browser.close()
    for (const server of servers.values()) {
      ;(await server).close()
    }
  }
}

const recordingTarget = () => requireTarget(options.target?.[0] ?? BASELINE)

const printFailures = (steps: readonly Step[], result: ReplayResult) => {
  for (const { step, message } of result.failures) {
    console.log(`  line ${step + 1}: ${JSON.stringify(steps[step])}`)
    console.log(`    ${message.split("\n").join("\n    ")}`)
  }
}

// A draft is replayed from the start for every new step. That way it cannot
// depend on anything that is not written in it.
const doSteps = async () => {
  const id = requireCase()
  const target = recordingTarget()
  const added = args.slice(1).map(parseStep)
  if (added.length === 0) {
    throw new Error("nothing to do: give at least one step")
  }
  const draft = readDraft(id)
  const steps = [...draft, ...added]
  await requireCloudFor(steps)
  const result = await withBrowser(async (runOn) =>
    (await runOn(target))(steps),
  )

  if (result.failures.length > 0) {
    console.log("failed, so none of these steps were added to the draft:")
    printFailures(steps, result)
    process.exitCode = 1
    return
  }
  writeLog(draftPath(id), steps)
  for (let i = draft.length; i < steps.length; i++) {
    const step = steps[i]
    console.log(`${i + 1}: ${JSON.stringify(step)}`)
    if (isSeeStep(step) || step.do === "open" || i === 0) {
      continue
    }
    const lines = diffSongStates(result.trace[i - 1], result.trace[i])
    const isUnread = steps.some(
      (s) => !isSeeStep(s) && s.do === "open" && s.keepUnsaved,
    )
    console.log(
      lines.length === 0
        ? isUnread
          ? "  the song is only read by a check"
          : "  the song did not change"
        : lines.map((line) => `  ${line}`).join("\n"),
    )
  }
}

const readSeeTarget = (kind: string | undefined): Omit<SeeStep, "is"> => {
  if (kind === undefined || !SEE_KINDS.includes(kind)) {
    throw new Error(`see what? ${SEE_KINDS.join(", ")}`)
  }
  const { track, text } = options
  const place: object =
    kind === "value" || kind === "color" ? JSON.parse(args[2] ?? "{}") : {}
  return {
    see: kind as SeeKind,
    ...place,
    ...(track === undefined ? {} : { track }),
    ...(text === undefined ? {} : { text }),
  }
}

const recordSee = async () => {
  const id = requireCase()
  const target = recordingTarget()
  const seen = readSeeTarget(args[1])
  const draft = readDraft(id)
  if (draft.length === 0) {
    throw new Error("the draft is empty")
  }
  const result = await withBrowser(async (runOn) =>
    (await runOn(target))(draft, { observe: seen }),
  )
  if (result.failures.length > 0) {
    printFailures(draft, result)
    throw new Error("the draft no longer replays")
  }
  const step = parseStep(
    JSON.stringify(
      observe(seen, result.observation, draft, {
        velocity: options.velocity,
      }),
    ),
  )
  writeLog(draftPath(id), [...draft, step])
  console.log(`${draft.length + 1}: ${JSON.stringify(step)}`)
}

const look = async () => {
  const id = requireCase()
  const target = recordingTarget()
  if (readDraft(id).length === 0) {
    throw new Error("the draft is empty")
  }
  const file = draftPath(id).replace(/\.jsonl$/, ".png")
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await withBrowser(async (runOn) =>
    (await runOn(target))(readDraft(id), { screenshotPath: file }),
  )
  console.log(file)
}

const save = async () => {
  const id = requireCase()
  const target = recordingTarget()
  const steps = readDraft(id)
  if (steps.length === 0 || !isSeeStep(steps[steps.length - 1])) {
    throw new Error("a log must end by checking the song: use see")
  }

  await withBrowser(async (runOn) => {
    const run = await runOn(target)
    const results = await Promise.all(
      Array.from({ length: SAVE_TIMES }, () => run(steps)),
    )
    const failed = results.find((r) => r.failures.length > 0)
    if (failed !== undefined) {
      printFailures(steps, failed)
      throw new Error("not saved: the draft does not replay")
    }
    if (results.some((r) => compareTraces(results[0].trace, r.trace))) {
      throw new Error("not saved: the same steps gave different songs")
    }

    const unchecked = await findUncheckedSteps(steps, run)
    for (const index of unchecked) {
      console.log(
        `note: nothing fails without line ${index + 1}: ${JSON.stringify(steps[index])}`,
      )
    }
    const operations = steps.filter((s) => !isSeeStep(s) && s.do !== "open")
    if (unchecked.length === operations.length) {
      throw new Error(
        "not saved: the log passes no matter which operation is left out. Add an operation that makes a difference, and check it",
      )
    }
  })

  writeLog(casePath(mapDir, id), steps)
  fs.rmSync(draftPath(id))
  console.log(`saved ${path.relative(root, casePath(mapDir, id))}`)
}

type Verdict = {
  id: string
  target: Target
  status: "same" | "different" | "broken" | "skipped"
}

const checkCases = async (
  ids: string[],
  targets: Target[],
  times: number,
): Promise<Verdict[]> => {
  const baseline = requireTarget(BASELINE)
  const canUseCloud = await isCloudRunning()
  return withBrowser(async (runOn) => {
    const checkCase = async (id: string): Promise<Verdict[]> => {
      const steps = loadLog(casePath(mapDir, id))
      if (needsCloud(steps) && !canUseCloud) {
        console.log(`skipped ${id}, the Firebase emulators are not running`)
        return targets.map((target) => ({ id, target, status: "skipped" }))
      }
      const expected = await (await runOn(baseline))(steps)
      return Promise.all(
        targets.map(async (target): Promise<Verdict> => {
          const run = await runOn(target)
          const results =
            target.name === BASELINE && times === 1
              ? [expected]
              : await Promise.all(
                  Array.from({ length: times }, () => run(steps)),
                )
          const allFailed = results.filter((r) => r.failures.length > 0)
          const [failed] = allFailed
          if (failed !== undefined) {
            console.log(
              `BROKEN ${id} on ${target.name} (${allFailed.length} of ${results.length} replays)`,
            )
            printFailures(steps, failed)
            return { id, target, status: "broken" }
          }
          for (const { trace } of results) {
            const difference = compareTraces(expected.trace, trace)
            if (difference !== null) {
              const { step, lines } = difference
              console.log(`DIFFERENT ${id} on ${target.name}`)
              console.log(`  line ${step + 1}: ${JSON.stringify(steps[step])}`)
              console.log(lines.map((line) => `    ${line}`).join("\n"))
              return { id, target, status: "different" }
            }
          }
          console.log(`ok ${id} on ${target.name}`)
          return { id, target, status: "same" }
        }),
      )
    }
    return (await Promise.all(ids.map(checkCase))).flat()
  })
}

const check = async () => {
  const ids = listCases(mapDir, args)
  if (ids.length === 0) {
    throw new Error("no logs match")
  }
  const times = Number(options.times)
  if (!Number.isInteger(times) || times < 1) {
    throw new Error("--times takes a positive whole number")
  }
  const targets = options.target?.map(requireTarget) ?? listTargets(workDir)
  const verdicts = await checkCases(ids, targets, times)
  if (verdicts.some((v) => v.status === "broken" || v.status === "different")) {
    process.exitCode = 1
  }
}

const writeStatus = async () => {
  const targets = listTargets(workDir)
  const ids = listCases(mapDir)
  const verdicts = await checkCases(ids, targets, 1)
  const row = (cells: string[]) => `| ${cells.join(" | ")} |`
  const lines = [
    "# Status by Version",
    "",
    "Written by `pnpm replay status`. Do not edit by hand.",
    "",
    row(["Log", ...targets.map((t) => t.name)]),
    row(["---", ...targets.map(() => "---")]),
    row(["Commit", ...targets.map((t) => `\`${t.commit.slice(0, 8)}\``)]),
    ...ids.map((id) =>
      row([
        `\`${id}\``,
        ...targets.map((target) => {
          const verdict = verdicts.find(
            (v) => v.id === id && v.target === target,
          )
          return verdict === undefined ? "" : verdict.status
        }),
      ]),
    ),
  ]
  fs.writeFileSync(path.join(mapDir, "status.md"), `${lines.join("\n")}\n`)
  console.log("wrote feature-map/status.md")
}

// Logs that give the same result on the target, according to status.md.
const listUnbrokenCases = (target: Target, ids: string[]): string[] => {
  const file = path.join(mapDir, "status.md")
  const [header, ...rows] = fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => line.split("|").map((cell) => cell.trim()))
  const column = header.indexOf(target.name)
  const isBroken = (id: string) =>
    rows.some((row) => row[1] === `\`${id}\`` && row[column] === "broken")
  return ids.filter((id) => !isBroken(id))
}

const RANDOM_STEPS = 15
const SHRINKING_TIME = 90_000
const FUZZ_CONCURRENCY = 4

const listFindings = (dir: string): string[] =>
  fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".jsonl"))
    .sort()

// What earlier runs have found is not reported again. Delete the folder to
// start over.
const loadFindings = (dir: string): Finding[] =>
  listFindings(dir).map((file) => {
    const report = fs.readFileSync(
      path.join(dir, file.replace(/jsonl$/, "txt")),
      "utf8",
    )
    return {
      kind: report.match(/^DIFFERENT ([^,]+),/)?.[1] ?? "",
      lines: [],
      steps: operationsOf(loadLog(path.join(dir, file))),
    }
  })

const fuzz = async () => {
  const baseline = requireTarget(BASELINE)
  const target = requireTarget(options.target?.[0] ?? "store")
  const deadline = Date.now() + Number(options.minutes) * 60_000
  const seed = Number(options.seed)
  const canUseCloud = await isCloudRunning()
  const logs = listUnbrokenCases(target, listCases(mapDir, args))
    .map((id) => ({ id, steps: loadLog(casePath(mapDir, id)) }))
    .filter(({ steps }) => canUseCloud || !needsCloud(steps))
    .map(({ id, steps }) => ({ id, start: operationsOf(steps) }))
    .filter(({ start }) => startsFrom(start))
  if (logs.length === 0) {
    throw new Error("no logs to start from")
  }
  const pool = poolOf(
    listCases(mapDir)
      .map((id) => loadLog(casePath(mapDir, id)))
      .filter((steps) => !needsCloud(steps)),
  )
  const findingsDir = path.join(workDir, "fuzz", target.name)
  fs.mkdirSync(findingsDir, { recursive: true })

  const servers = await Promise.all([baseline, target].map(serveTarget))
  const [forBaseline, forTarget] = servers.map(({ url }) => ({
    url,
    loadSong: (name: string) => loadSong(mapDir, name),
  }))
  const pair: Pair = { baseline: forBaseline, other: forTarget }
  const findings = loadFindings(findingsDir)
  const known = findings.length
  // numbers are not used again, even when a finding was deleted
  let lastNumber = Math.max(
    0,
    ...listFindings(findingsDir).map((file) => Number.parseInt(file, 10)),
  )
  const count = { sessions: 0, operations: 0, repeated: 0, unstable: 0 }

  // a browser that has been used for long gets slow
  const SESSIONS_PER_BROWSER = 60
  const work = async () => {
    while (Date.now() < deadline) {
      const browser = await launchBrowser()
      try {
        for (
          let i = 0;
          i < SESSIONS_PER_BROWSER && Date.now() < deadline;
          i++
        ) {
          await runSession(browser, count.sessions++)
        }
      } catch (e) {
        console.log(
          `the browser had to be started again: ${(e as Error).message.split("\n")[0]}`,
        )
      } finally {
        await browser.close()
      }
    }
  }

  const runSession = async (browser: Browser, session: number) => {
    const random = createRandom(seed * 1_000_003 + session)
    const { id, start } =
      session < logs.length * 2
        ? logs[(session * 211 + seed) % logs.length]
        : random.pick(logs)
    // the pictures of cloud features show ids and times
    const draws = random.chance(0.3) && !needsCloud(start)
    const { steps, difference } = await explore(
      browser,
      pair,
      {
        start,
        pool,
        length: RANDOM_STEPS,
        draws,
        keepUnsaved: random.chance(0.25),
      },
      random,
    )
    count.operations += steps.length
    if (difference === null || isPlaybackScroll(difference, steps)) {
      return
    }
    if (findings.some((f) => isRepeated(f, steps, difference))) {
      count.repeated++
      return
    }
    let last = difference
    let pictures: Outcome["pictures"]
    const stillDiffers = async (shorter: typeof steps) => {
      const outcome = await repeat(browser, pair, shorter, draws)
      if (outcome.difference?.kind !== difference.kind) {
        return null
      }
      last = outcome.difference
      pictures = outcome.pictures
      return outcome.steps
    }
    if ((await stillDiffers(steps)) === null) {
      count.unstable++
      return
    }
    const shortest = await shrink(
      steps,
      (shorter) => stillDiffers([...shorter]),
      Date.now() + SHRINKING_TIME,
    )
    // the picture may only have been late
    if ((await stillDiffers(shortest)) === null) {
      count.unstable++
      return
    }
    // somebody else may have found it in the meantime
    if (findings.some((f) => isRepeated(f, shortest, last))) {
      count.repeated++
      return
    }
    findings.push({ ...last, steps: shortest })
    lastNumber++
    const name = String(lastNumber).padStart(3, "0")
    fs.writeFileSync(
      path.join(findingsDir, `${name}.jsonl`),
      formatLog(shortest),
    )
    pictures?.forEach((picture, i) => {
      const version = [baseline, target][i].name
      fs.writeFileSync(
        path.join(findingsDir, `${name}.${version}.png`),
        picture,
      )
    })
    const report = [
      `DIFFERENT ${last.kind}, from ${id} (${name}, seed ${seed}, session ${session}${draws ? ", drawn" : ""})`,
      ...shortest.map((step) => `  ${JSON.stringify(step)}`),
      ...last.lines.slice(0, 12).map((line) => `    ${line.slice(0, 400)}`),
    ].join("\n")
    fs.writeFileSync(path.join(findingsDir, `${name}.txt`), `${report}\n`)
    console.log(report)
  }

  try {
    await Promise.all(Array.from({ length: FUZZ_CONCURRENCY }, work))
  } finally {
    for (const server of servers) {
      server.close()
    }
  }
  console.log(
    `${count.sessions} sessions, ${count.operations} operations, ${findings.length - known} new differences (${count.repeated} seen again, ${count.unstable} not repeatable)`,
  )
}

const commands: Record<string, () => void | Promise<void>> = {
  build: () => {
    const [name] = args
    if (name === undefined) {
      throw new Error("build what? main, store, or a new name")
    }
    const target = buildTarget(root, workDir, name, options.ref)
    console.log(`${target.name} is built from ${target.commit}`)
  },
  targets: () => {
    for (const { name, commit } of listTargets(workDir)) {
      console.log(`${name} ${commit}`)
    }
  },
  do: doSteps,
  see: recordSee,
  look,
  show: () => {
    process.stdout.write(formatLog(readDraft(requireCase())))
  },
  undo: () => {
    const id = requireCase()
    writeLog(draftPath(id), readDraft(id).slice(0, -1))
  },
  discard: () => {
    fs.rmSync(draftPath(requireCase()), { force: true })
  },
  edit: () => {
    const id = requireCase()
    writeLog(draftPath(id), loadLog(casePath(mapDir, id)))
    console.log(`editing a copy of ${id}`)
  },
  save,
  lint: () => {
    const problems = lintFeatureMap(mapDir)
    console.log(problems.length === 0 ? "ok" : problems.join("\n"))
    if (problems.length > 0) {
      process.exitCode = 1
    }
  },
  check,
  status: writeStatus,
  desktop: async () => {
    const electronDir = path.join(root, "electron")
    const failures = await runDesktopScripts(mapDir, electronDir, args)
    // on Windows, what is left of the apps would keep this process alive
    setTimeout(() => process.exit(failures > 0 ? 1 : 0), 500)
  },
  fuzz,
}

const main = async () => {
  if (command === undefined || options.help) {
    console.log(USAGE)
    return
  }
  const run = commands[command]
  if (run === undefined) {
    throw new Error(`unknown command "${command}"\n\n${USAGE}`)
  }
  await run()
}

main().catch((e: unknown) => {
  console.error((e as Error).message)
  process.exitCode = 1
})
