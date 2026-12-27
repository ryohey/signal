import { getCloud } from "../services/cloud"
import { reportFailure } from "../services/reportFailure"

/** Deletes the songs, the profile and the account, and signs out */
export const deleteAccount = async () => {
  const { api, auth } = getCloud()
  const res = await reportFailure(api.account.$delete())
  if (!res.ok) {
    throw new Error(await res.text())
  }
  await auth.signOut()
}
