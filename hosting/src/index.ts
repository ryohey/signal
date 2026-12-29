import { BACKEND, isBackendPath } from "./routes"

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (!isBackendPath(url.pathname)) {
      return new Response("Not found", { status: 404 })
    }

    const forwarded = new Request(BACKEND + url.pathname + url.search, request)
    const address = request.headers.get("cf-connecting-ip")
    if (address !== null) {
      forwarded.headers.set("x-forwarded-for", address)
    }
    // The client follows redirects itself, so that its address changes
    return fetch(forwarded, { redirect: "manual" })
  },
}
