import { createContext, useContext } from 'react'

export type PlanKey = 'free' | 'team' | 'enterprise'
export type Billing = 'monthly' | 'annual'

export const PLAN_NAME: Record<PlanKey, string> = {
  free: 'Free',
  team: 'Team',
  enterprise: 'Enterprise',
}

/** Team pricing, per seat. Annual is billed once a year at the lower monthly rate. */
export const TEAM_PRICE: Record<Billing, number> = { monthly: 12, annual: 10 }
export const FREE_SEAT_LIMIT = 10

export type PlanState = {
  plan: PlanKey | null
  billing: Billing
  seats: number
  setPlan: (p: PlanKey | null) => void
  setBilling: (b: Billing) => void
  setSeats: (n: number) => void
  /** Pick a plan, scroll to the early-access form and focus its field. */
  choosePlan: (p: PlanKey) => void
}

export const PlanContext = createContext<PlanState | null>(null)

export function usePlan() {
  const ctx = useContext(PlanContext)
  if (!ctx) throw new Error('usePlan must be used inside PlanContext')
  return ctx
}

export const money = (n: number) => `$${n.toLocaleString('en-US')}`
