import { useCallback, useMemo, useState } from 'react'
import { Faq } from './components/Faq'
import { Features } from './components/Features'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Logos } from './components/Logos'
import { Nav } from './components/Nav'
import { Pricing } from './components/Pricing'
import { Voices } from './components/Voices'
import { Workflow } from './components/Workflow'
import { PlanContext, type Billing, type PlanKey, type PlanState } from './plan'
import { PrContext, type PrState } from './pr'

export default function App() {
  const [plan, setPlan] = useState<PlanKey | null>(null)
  const [billing, setBilling] = useState<Billing>('annual')
  const [seats, setSeats] = useState(8)
  const [merged, setMerged] = useState(false)
  const pr = useMemo<PrState>(() => ({ merged, setMerged }), [merged])

  const choosePlan = useCallback((p: PlanKey) => {
    setPlan(p)
    const target = document.getElementById('early-access')
    if (!target) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    // Focus the field once the scroll has settled, without a second jump.
    window.setTimeout(() => document.getElementById('early-email')?.focus({ preventScroll: true }), reduce ? 0 : 650)
  }, [])

  const value = useMemo<PlanState>(
    () => ({ plan, billing, seats, setPlan, setBilling, setSeats, choosePlan }),
    [plan, billing, seats, choosePlan],
  )

  return (
    <PlanContext.Provider value={value}>
      <PrContext.Provider value={pr}>
      <Nav />
      <main id="main">
        <Hero />
        <Logos />
        <Features />
        <Workflow />
        <Pricing />
        <Voices />
        <Faq />
      </main>
      <Footer />
      </PrContext.Provider>
    </PlanContext.Provider>
  )
}
