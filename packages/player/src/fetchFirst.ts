/**
 * Downloads a file from the first of the URLs that answers. The next one is
 * tried when a server cannot be reached, answers with an error, does not
 * answer in time, or the download breaks off.
 */
export async function fetchFirst(
  urls: readonly string[],
  timeout = 10_000,
): Promise<ArrayBuffer> {
  let lastError: unknown = new Error("No URL to download from")
  for (const url of urls) {
    try {
      return await fetchFile(url, timeout)
    } catch (e) {
      lastError = e
    }
  }
  throw lastError
}

async function fetchFile(url: string, timeout: number) {
  const controller = new AbortController()
  const timer = setTimeout(
    () => controller.abort(new Error(`No answer from ${url}`)),
    timeout,
  )
  const response = await fetch(url, { signal: controller.signal }).finally(() =>
    // The download itself may take long on a slow line
    clearTimeout(timer),
  )
  if (!response.ok) {
    throw new Error(`${response.status} from ${url}`)
  }
  return await response.arrayBuffer()
}
