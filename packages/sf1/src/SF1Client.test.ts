import { describe, expect, it, vi } from "vitest"
import { SF1Client, SF1NotFoundError } from "./SF1Client"
import { sha256Hex } from "./sha256"

const data = new TextEncoder().encode("soundfont").buffer as ArrayBuffer
const sha256 = await sha256Hex(data)

const font = (id: string, versions: string[]) => ({
  id,
  name: id,
  description: "",
  author: "",
  license: "MIT",
  files: versions.map((packageVersion) => ({
    packageVersion,
    acceptedAt: "2026-12-24T00:00:00.000Z",
  })),
})

const createClient = (files: Record<string, unknown>) => {
  const fetch = vi.fn(async (url: string | URL | Request) => {
    const file = files[String(url)]
    if (file === undefined) {
      return new Response(null, { status: 404 })
    }
    return file instanceof ArrayBuffer
      ? new Response(file)
      : Response.json(file)
  })
  const client = new SF1Client({
    mirrors: ["https://a/", "https://b/"],
    dataApi: "https://data/",
    fetch,
  })
  return { client, urls: () => fetch.mock.calls.map(([url]) => String(url)) }
}

const resolved = {
  "https://data/packages/npm/@sf1/index/resolved": { version: "1.2.3" },
}
const hashes = (mirror: string, file?: string) => ({
  [`https://${mirror}/@sf1/index@1.2.3/hashes/${sha256.slice(0, 2)}.json`]: {
    [sha256]: { name: "Harp", ...(file && { file }) },
  },
})

describe("SF1Client", () => {
  it("adds up the requests for all files of a SoundFont", async () => {
    const { client } = createClient({
      ...resolved,
      "https://a/@sf1/index@1.2.3/index.json": {
        formatVersion: 1,
        fonts: [font("x", ["1.0.0", "1.1.0"]), font("y", ["1.2.0"])],
      },
      "https://data/stats/packages/npm/@sf1/soundfonts/versions?period=month": [
        { version: "1.0.0", hits: { total: 3 } },
        { version: "1.1.0", hits: { total: 4 } },
      ],
    })
    expect(await client.getSoundFonts()).toMatchObject([
      { id: "x", packageVersion: "1.1.0", requests: 7 },
      { id: "y", packageVersion: "1.2.0", requests: 0 },
    ])
  })

  it("reads the index of a mirror that does not have the newest version", async () => {
    const { client, urls } = createClient(resolved)
    client.mirrors = ["https://own/"]
    await expect(client.getInstrumentFile(sha256)).rejects.toThrow()
    const file = `hashes/${sha256.slice(0, 2)}.json`
    expect(urls().slice(1)).toEqual([
      `https://own/@sf1/index@1.2.3/${file}`,
      `https://own/@sf1/index/${file}`,
    ])
  })

  it("lists the SoundFonts without the API of jsDelivr", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const { client } = createClient({
      "https://a/@sf1/index/index.json": {
        formatVersion: 1,
        fonts: [font("x", ["1.0.0"])],
      },
    })
    expect(await client.getSoundFonts()).toMatchObject([
      { id: "x", requests: null },
    ])
  })

  it("finds a file by its hash", async () => {
    const { client } = createClient({
      ...resolved,
      ...hashes("a", "@sf1/soundfonts@1.0.0/instruments/harp.sf2"),
      "https://a/@sf1/soundfonts@1.0.0/instruments/harp.sf2": data,
    })
    expect(await client.getInstrumentFile(sha256)).toEqual(data)
  })

  it("uses the next mirror when a file is missing or another one", async () => {
    const file = "@sf1/soundfonts@1.0.0/instruments/harp.sf2"
    const { client } = createClient({
      ...resolved,
      ...hashes("b", file),
      [`https://a/${file}`]: new ArrayBuffer(3),
      [`https://b/${file}`]: data,
    })
    expect(await client.getInstrumentFile(sha256)).toEqual(data)
  })

  it("refuses a file that does not match the hash", async () => {
    const { client } = createClient({
      "https://a/x.sf2": new ArrayBuffer(3),
      "https://b/x.sf2": new ArrayBuffer(3),
    })
    await expect(
      client.getInstrumentFile(sha256, { file: "x.sf2" }),
    ).rejects.toThrow("does not match")
  })

  it("tells an unknown or removed instrument from a failure", async () => {
    const removed = createClient({ ...resolved, ...hashes("a") }).client
    await expect(removed.getInstrumentFile(sha256)).rejects.toThrow(
      SF1NotFoundError,
    )
    const offline = createClient(resolved).client
    await expect(offline.getInstrumentFile(sha256)).rejects.not.toThrow(
      SF1NotFoundError,
    )
  })

  it("does not follow a path to another place", async () => {
    const { client, urls } = createClient({
      ...resolved,
      ...hashes("a", "../../evil.sf2"),
    })
    await expect(client.getInstrumentFile(sha256)).rejects.toThrow()
    expect(urls().some((url) => url.includes("evil"))).toBe(false)
  })
})
