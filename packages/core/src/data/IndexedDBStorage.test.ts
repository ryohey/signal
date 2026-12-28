import "fake-indexeddb/auto"
import { describe, expect, it, vi } from "vitest"
import { IndexedDBStorage } from "./IndexedDBStorage"

describe("IndexedDBStorage", () => {
  it("connects again after the browser closed the connection", async () => {
    const open = vi.spyOn(indexedDB, "open")
    const closeConnection = () => {
      const request: IDBOpenDBRequest = open.mock.results.at(-1)?.value
      request.result.close()
    }
    const storage = new IndexedDBStorage<string, { name: string }>("test", 1)
    await storage.init()

    const first = await storage.save("a", { name: "A" })
    closeConnection()
    const second = await storage.save("b", { name: "B" })
    closeConnection()
    await storage.delete(first)
    closeConnection()

    expect(await storage.load(second)).toBe("b")
    expect(await storage.load(first)).toBeNull()
    expect(await storage.list()).toEqual({ [second]: { name: "B" } })
    expect(open).toHaveBeenCalledTimes(4)
  })
})
