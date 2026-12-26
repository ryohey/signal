import { type Client, createClient } from "@signal-app/api"

// During development the emulators stand in for the backend, unless asked
// otherwise
const usesEmulators =
  process.env["NODE_ENV"] !== "production" &&
  process.env["FIREBASE_USE_PRODUCTION"] !== "true"

const createCloud = (): Client | null => {
  const apiKey = process.env["FIREBASE_API_KEY"]
  const authDomain = process.env["FIREBASE_AUTH_DOMAIN"]
  const projectId = process.env["FIREBASE_PROJECT_ID"]
  if (
    apiKey === undefined ||
    authDomain === undefined ||
    projectId === undefined
  ) {
    console.warn("Signing in is not available without the FIREBASE_* variables")
    return null
  }
  return createClient({
    firebaseConfig: { apiKey, authDomain, projectId },
    ...(usesEmulators && {
      emulatorHost: window.location.hostname,
    }),
  })
}

/** null when the app was built without the settings of the backend */
export const cloud = createCloud()

/** For what can only be reached after signing in */
export const getCloud = (): Client => {
  if (cloud === null) {
    throw new Error("The cloud is not available")
  }
  return cloud
}
