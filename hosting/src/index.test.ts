import { afterEach, describe, expect, it, vi } from "vitest"
import worker from "./index"

const env = { LANDING: { fetch: vi.fn<typeof fetch>() } }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("worker", () => {
  it("forwards the request as it is and does not follow redirects", async () => {
    const answer = new Response(null, { status: 308 })
    const fetch = vi.fn(async () => answer)
    vi.stubGlobal("fetch", fetch)

    const response = await worker.fetch(
      new Request("https://signalmidi.app/mcp?a=1", {
        method: "POST",
        body: "{}",
        headers: { authorization: "Bearer x", "cf-connecting-ip": "192.0.2.1" },
      }),
      env,
    )

    expect(response).toBe(answer)
    const [request, init] = fetch.mock.lastCall as unknown as [
      Request,
      RequestInit,
    ]
    expect(request.url).toBe(
      "https://us-central1-signal-9546d.cloudfunctions.net/api/mcp?a=1",
    )
    expect(request.method).toBe("POST")
    expect(await request.text()).toBe("{}")
    expect(request.headers.get("authorization")).toBe("Bearer x")
    expect(request.headers.get("x-forwarded-for")).toBe("192.0.2.1")
    expect(init.redirect).toBe("manual")
  })

  it("answers 404 for unknown paths", async () => {
    const response = await worker.fetch(
      new Request("https://signalmidi.app/nothing"),
      env,
    )
    expect(response.status).toBe(404)
  })

  it("passes the pages of signal-landing to its Worker", async () => {
    const page = new Response("page")
    env.LANDING.fetch.mockResolvedValueOnce(page)
    const request = new Request("https://signalmidi.app/ja")
    expect(await worker.fetch(request, env)).toBe(page)
    expect(env.LANDING.fetch).toHaveBeenCalledWith(request, {
      redirect: "manual",
    })
  })

  it("redirects old links to languages", async () => {
    const response = await worker.fetch(
      new Request("https://signalmidi.app/?lang=ja"),
      env,
    )
    expect(response.status).toBe(308)
    expect(response.headers.get("location")).toBe("https://signalmidi.app/ja")
  })
})
