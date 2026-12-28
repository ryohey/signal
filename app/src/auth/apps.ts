import { getCloud } from "../services/cloud"
import { reportFailure } from "../services/reportFailure"

export interface ConnectedApp {
  id: string
  name: string
  host: string
}

const assertOk = (res: { ok: boolean; status: number }) => {
  if (!res.ok) {
    throw new Error(`The backend answered ${res.status}`)
  }
}

export const listApps = async (): Promise<ConnectedApp[]> => {
  const res = await reportFailure(getCloud().api.connections.$get())
  assertOk(res)
  return (await res.json()).connections
}

export const disconnectApp = async (id: string) =>
  assertOk(
    await reportFailure(
      getCloud().api.connections[":id"].$delete({ param: { id } }),
    ),
  )

/** What an app wrote into the address of this page. The API checks it. */
const readRequest = (search: string) => {
  const { scope, state, ...required } = Object.fromEntries(
    new URLSearchParams(search),
  )
  return {
    response_type: required["response_type"] as "code",
    client_id: required["client_id"] ?? "",
    redirect_uri: required["redirect_uri"] ?? "",
    code_challenge: required["code_challenge"] ?? "",
    code_challenge_method: required["code_challenge_method"] as "S256",
    resource: required["resource"] ?? "",
    ...(scope !== undefined && { scope }),
    ...(state !== undefined && { state }),
  }
}

export interface AccessRequest {
  name: string
  host: string
  /** The app runs on this computer, and could be any program */
  isLocal: boolean
  redirectHost: string
  cancelUrl: string
  /** Reviewers of the stores can sign in with a password at the moment */
  hasReviewSignIn: boolean
}

/** null: it is no app that can connect */
export const describeAccessRequest = async (
  search: string,
): Promise<AccessRequest | null> => {
  const res = await reportFailure(
    getCloud().api["access-requests"].$get({ query: readRequest(search) }),
  )
  if (res.status === 400) {
    return null
  }
  assertOk(res)
  return res.json()
}

/** false: the password is wrong */
export const signInForReview = async (password: string): Promise<boolean> => {
  const { api, auth } = getCloud()
  const res = await reportFailure(
    api["review-sign-in"].$post({ json: { password } }),
  )
  if (res.status === 403) {
    return false
  }
  assertOk(res)
  await auth.signInWithToken((await res.json()).token)
  return true
}

/** Returns the address that gives the app the access */
export const allowAccess = async (search: string): Promise<string> => {
  const res = await reportFailure(
    getCloud().api["access-requests"].$post({ json: readRequest(search) }),
  )
  if (!res.ok) {
    throw new Error(`The backend answered ${res.status}`)
  }
  return (await res.json()).url
}
