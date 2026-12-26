import { mkdtemp, readdir, rm, writeFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { afterEach, beforeEach, expect, it } from "vitest"
import { InstrumentCacheFolder } from "../../electron/src/InstrumentCacheFolder"

const a = "a".repeat(64)
const b = "b".repeat(64)

// Only the version of the format matters
const soundFont = (version: number) => {
  const data = new Uint8Array(40)
  data[28] = version
  return data.buffer
}

let root: string
let cache: InstrumentCacheFolder

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "sf1-"))
  cache = new InstrumentCacheFolder(path.join(root, "cache"))
})

afterEach(() => rm(root, { recursive: true }))

it("is empty before anything is downloaded", async () => {
  expect(await cache.list()).toEqual([])
  expect(await cache.read(a)).toBeNull()
})

it("keeps instruments as files with readable names", async () => {
  await cache.save({ sha256: a, name: "Harp", font: "Fluid R3" }, soundFont(3))
  await cache.save({ sha256: b, name: "Kit", font: "Fluid R3" }, soundFont(2))
  expect(
    (await readdir(path.join(cache.directory, "Fluid R3"))).sort(),
  ).toEqual([`Harp [${a}].sf3`, `Kit [${b}].sf2`])
  expect(await cache.read(a)).toEqual(soundFont(3))
  expect(await cache.list()).toContainEqual({
    sha256: a,
    name: "Harp",
    font: "Fluid R3",
    size: 40,
    downloadedAt: expect.any(Number),
  })
})

it("deletes files, but nothing that it did not save", async () => {
  await cache.save({ sha256: a, name: "A", font: "One" }, soundFont(3))
  await cache.save({ sha256: b, name: "B", font: "Two" }, soundFont(3))
  await writeFile(path.join(cache.directory, "Two", "mine.txt"), "")
  await cache.delete([a, b])
  expect(await cache.list()).toEqual([])
  expect(await readdir(cache.directory)).toEqual(["Two"])
})

it.each([
  "../../out",
  "..",
  "",
  "CON",
  "a/b\\c:d",
  "x".repeat(500),
  "🎻".repeat(99),
])("stays in its folder with the name %j", async (name) => {
  await cache.save({ sha256: a, name, font: name }, soundFont(3))
  expect(await readdir(root)).toEqual(["cache"])
  expect(await cache.read(a)).toEqual(soundFont(3))
  expect(await cache.list()).toHaveLength(1)
})

it("only takes a hash", async () => {
  await expect(
    cache.save({ sha256: "../x", name: "", font: "" }, soundFont(3)),
  ).rejects.toThrow()
})
