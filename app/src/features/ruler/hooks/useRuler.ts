import { useState } from "react"

export function useRuler() {
  const [selectedTimeSignatureEventIds, setSelectedTimeSignatureEventIds] =
    useState<Set<number>>(new Set())

  const selectTimeSignature = (id: number) => {
    setSelectedTimeSignatureEventIds(new Set([id]))
  }

  const clearSelectedTimeSignature = () => {
    setSelectedTimeSignatureEventIds(new Set())
  }

  return {
    selectedTimeSignatureEventIds,
    selectTimeSignature,
    clearSelectedTimeSignature,
  }
}
