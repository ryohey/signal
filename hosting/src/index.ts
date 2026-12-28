import { findDestination } from "./routes"

export default {
  async fetch(request: Request): Promise<Response> {
    const destination = findDestination(new URL(request.url))
    if (destination === null) {
      return new Response("Not found", { status: 404 })
    }

    const forwarded = new Request(destination, request)
    const address = request.headers.get("cf-connecting-ip")
    if (address !== null) {
      forwarded.headers.set("x-forwarded-for", address)
    }
    // The browser follows redirects itself, so that its address changes
    return fetch(forwarded, { redirect: "manual" })
  },
}
