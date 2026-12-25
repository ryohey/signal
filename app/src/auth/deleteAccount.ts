import { getCloud } from "../services/cloud"

/** Deletes the songs, the profile and the account, and signs out */
export const deleteAccount = async () => {
  const { api, auth } = getCloud()
  const res = await api.account.$delete()
  if (!res.ok) {
    throw new Error(await res.text())
  }
  await auth.signOut()
}
