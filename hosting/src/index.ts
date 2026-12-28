import { EXTERNAL_SITES, findNewAddress, findSite } from "./routes"

export interface Env {
  /** The Worker of https://github.com/ryohey/signal-landing */
  LANDING: { fetch: typeof fetch }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const newAddress = findNewAddress(url)
    if (newAddress !== null) {
      return Response.redirect(newAddress, 308)
    }

    const site = findSite(url.pathname)
    if (site === null) {
      return new Response("Not found", { status: 404 })
    }
    // The browser follows redirects itself, so that its address changes
    if (site === "landing") {
      return env.LANDING.fetch(request, { redirect: "manual" })
    }

    const forwarded = new Request(
      EXTERNAL_SITES[site] + url.pathname + url.search,
      request,
    )
    const address = request.headers.get("cf-connecting-ip")
    if (address !== null) {
      forwarded.headers.set("x-forwarded-for", address)
    }
    return fetch(forwarded, { redirect: "manual" })
  },
}
