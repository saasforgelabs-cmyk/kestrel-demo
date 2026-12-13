import { createContext, useContext } from 'react'

/** Merge state of the demo pull request #1182, shared by the hero list, its command menu and the Features PR card. */
export type PrState = {
  merged: boolean
  setMerged: (merged: boolean) => void
}

export const PrContext = createContext<PrState | null>(null)

export function usePr() {
  const ctx = useContext(PrContext)
  if (!ctx) throw new Error('usePr must be used inside PrContext')
  return ctx
}
