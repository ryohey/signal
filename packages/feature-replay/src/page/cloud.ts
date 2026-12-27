export type PageCloud = {
  // who signs in at the next sign-in window. Without a name the window is
  // closed.
  chooseAccount: (name: string) => void
  // the same for the desktop app, which signs in with this token
  signInFromDesktop: () => string | null
  withoutIds: (text: string) => string
  // the addresses of new windows since the last call
  takeOpenedPages: () => string[]
  // milliseconds in real time since the page last heard from the cloud, or
  // null while an answer is still missing
  quietFor: () => number | null
}

// Lets a build that is made for production talk to the Firebase emulators, and
// stands in for the window in which people sign in to Google and others.
//
// Runs inside the page, see runtime.ts.
export const installCloud = () => {
  const HOST = "http://127.0.0.1"
  // The emulator runs functions only for the project in .firebaserc of
  // signal-backend. What they store is shared by all replays, but belongs to
  // people that only exist in one of them.
  const FUNCTIONS_PROJECT = "signal-9546d"
  const now = performance.now.bind(performance)

  const redirect = (address: string): string => {
    const url = new URL(address, window.location.href)
    switch (url.hostname) {
      case "identitytoolkit.googleapis.com":
      case "securetoken.googleapis.com":
        return `${HOST}:9099/${url.hostname}${url.pathname}${url.search}`
      case "firestore.googleapis.com":
        return `${HOST}:8080${url.pathname}${url.search}`
      default: {
        // <region>-<project>.cloudfunctions.net
        const [, region] =
          url.hostname.match(/^(\w+-\w+)-.+\.cloudfunctions\.net$/) ?? []
        return region === undefined
          ? address
          : `${HOST}:5001/${FUNCTIONS_PROJECT}/${region}${url.pathname}${url.search}`
      }
    }
  }

  let lastActivity = now()
  let waiting = 0
  const noteActivity = () => {
    lastActivity = now()
  }
  // these stay open to receive changes
  const isStream = (url: string) => /\/channel\?/.test(url)

  const realOpen = XMLHttpRequest.prototype.open
  XMLHttpRequest.prototype.open = function (
    method: string,
    address: string | URL,
    ...rest: unknown[]
  ) {
    const url = redirect(String(address))
    if (url !== String(address)) {
      const isCounted = !isStream(url)
      this.addEventListener("loadstart", () => {
        noteActivity()
        waiting += isCounted ? 1 : 0
      })
      this.addEventListener("progress", noteActivity)
      this.addEventListener("loadend", () => {
        noteActivity()
        waiting -= isCounted ? 1 : 0
      })
    }
    realOpen.apply(this, [method, url, ...rest] as unknown as Parameters<
      typeof realOpen
    >)
  }

  // a request cannot be given another address, only taken apart
  const toInit = async (request: Request): Promise<RequestInit> => ({
    method: request.method,
    headers: request.headers,
    credentials: request.credentials,
    signal: request.signal,
    body: ["GET", "HEAD"].includes(request.method)
      ? null
      : await request.text(),
  })

  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const address = input instanceof Request ? input.url : String(input)
    const url = redirect(address)
    if (url === address) {
      return realFetch(input, init)
    }
    if (/\/v1\/projects\?/.test(url)) {
      // the emulator only knows of localhost
      return Response.json({ authorizedDomains: [window.location.hostname] })
    }
    if (/:5001\/.*\/deleteAccount$/.test(url)) {
      // Versions from before the API called this function. It would look for
      // their songs in another project than they are in, see replay.ts.
      return Response.json({ result: null })
    }
    const isCounted = !isStream(url)
    noteActivity()
    waiting += isCounted ? 1 : 0
    try {
      return await realFetch(
        url,
        input instanceof Request ? await toInit(input) : init,
      )
    } finally {
      noteActivity()
      waiting -= isCounted ? 1 : 0
    }
  }

  // Firebase opens the sign-in window and is told the outcome by a hidden
  // frame, which it handles through Google's gapi.
  type AuthMessage = { type: string; authEvent: object }
  type AuthListener = (message: AuthMessage) => unknown
  let notify: AuthListener = () => {}
  let account: string | null = null

  const frame = {
    restyle: () => {},
    ping: (callback: () => void) => {
      callback()
      return Promise.resolve()
    },
    register: (_type: string, listener: AuthListener) => {
      notify = listener
    },
    send: (_type: string, _message: object, callback: (r: object) => void) => {
      try {
        callback([{ webStorageSupport: true }])
      } catch {
        // Firebase throws here even after a good answer, and gapi ignores it
      }
    },
  }
  Object.assign(window, {
    gapi: {
      iframes: {
        Iframe: () => {},
        CROSS_ORIGIN_IFRAMES_FILTER: null,
        getContext: () => ({
          open: async (
            _options: object,
            ready: (f: typeof frame) => Promise<typeof frame>,
          ) => ready(frame),
        }),
      },
    },
  })

  const createToken = (name: string) => {
    // Replays run at the same time, so the same name must not be the same
    // person in all of them. It is within one replay.
    const key = "replay-person"
    const person = localStorage.getItem(key) ?? crypto.randomUUID()
    localStorage.setItem(key, person)
    const id = `${name.toLowerCase().replace(/\W+/g, "-")}-${person}`
    return JSON.stringify({
      sub: id,
      name,
      email: `${id}@example.com`,
      email_verified: true,
    })
  }

  const takeAccount = () => {
    const name = account
    account = null
    return name
  }

  // the IDs and the port are different in every replay
  const withoutIds = (text: string) =>
    text
      .replaceAll(window.location.origin, "")
      .replace(/\/(users|songs)\/[^/?&#]+/g, "/$1/<id>")
      .replace(/([?&]song=)[^&#]+/g, "$1<id>")

  let openedPages: string[] = []
  window.addEventListener("click", (e) => {
    const link =
      e.target instanceof Element ? e.target.closest("a[target=_blank]") : null
    if (link instanceof HTMLAnchorElement) {
      e.preventDefault()
      openedPages.push(withoutIds(link.href))
    }
  })
  navigation.addEventListener("navigate", (e) => {
    if (e.destination.url.startsWith("mailto:")) {
      e.preventDefault()
      openedPages.push(withoutIds(decodeURIComponent(e.destination.url)))
    }
  })
  const openSignInWindow = () => {
    const popup = {
      closed: false,
      focus: () => {},
      close: () => {
        popup.closed = true
      },
      document: { title: "", body: { textContent: "" } },
      location: {
        replace: (address: string) => {
          const { searchParams } = new URL(address, window.location.href)
          const name = takeAccount()
          setTimeout(() => {
            if (name !== null) {
              notify({
                type: "authEvent",
                authEvent: {
                  type: searchParams.get("authType"),
                  eventId: searchParams.get("eventId"),
                  urlResponse: "http://localhost",
                  postBody: new URLSearchParams({
                    id_token: createToken(name),
                    providerId: searchParams.get("providerId") ?? "",
                  }).toString(),
                  sessionId: "replay",
                  tenantId: null,
                  error: null,
                },
              })
            }
            popup.close()
          }, 0)
        },
      },
    }
    return popup
  }

  window.open = (address) => {
    // It opens empty and gets its address later, or has it from the start in
    // versions before that
    const isEmpty = String(address ?? "") === ""
    const url = new URL(String(address ?? ""), window.location.href)
    if (!isEmpty && !url.pathname.endsWith("/__/auth/handler")) {
      openedPages.push(withoutIds(decodeURIComponent(url.href)))
      return null
    }
    const popup = openSignInWindow()
    if (!isEmpty) {
      popup.location.replace(url.href)
    }
    return popup as unknown as Window
  }

  window.__cloud = {
    withoutIds,
    signInFromDesktop: () => {
      const name = takeAccount()
      return name === null ? null : createToken(name)
    },
    chooseAccount: (name) => {
      account = name
    },
    takeOpenedPages: () => {
      const pages = openedPages
      openedPages = []
      return pages
    },
    quietFor: () => (waiting > 0 ? null : now() - lastActivity),
  }
}
