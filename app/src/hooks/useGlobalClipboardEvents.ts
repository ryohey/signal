import { isRunningInElectron } from "@signal-app/core"
import { useEffect } from "react"
import { isTextField } from "../helpers/isTextField"

// In a field, these work on its text
const listen = (name: "cut" | "copy" | "paste", callback: () => void) => {
  const listener = (e: ClipboardEvent) => {
    if (!isTextField(e.target)) {
      callback()
    }
  }
  document.addEventListener(name, listener)
  return () => document.removeEventListener(name, listener)
}

export function useGlobalClipboardEvents({
  onCopy,
  onCut,
  onPaste,
}: {
  onCopy: () => void
  onCut: () => void
  onPaste: () => void
}) {
  useEffect(() => listen("cut", onCut), [onCut])

  useEffect(() => listen("copy", onCopy), [onCopy])

  useEffect(() => listen("paste", onPaste), [onPaste])

  useEffect(() => {
    if (isRunningInElectron()) {
      return window.electronAPI.onCopy(onCopy)
    }
    return undefined
  }, [onCopy])

  useEffect(() => {
    if (isRunningInElectron()) {
      return window.electronAPI.onCut(onCut)
    }
    return undefined
  }, [onCut])

  useEffect(() => {
    if (isRunningInElectron()) {
      return window.electronAPI.onPaste(onPaste)
    }
    return undefined
  }, [onPaste])
}
