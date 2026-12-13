import type { ReactNode } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { FREE_SEAT_LIMIT, money, TEAM_PRICE, usePlan, type Billing, type PlanKey } from '../plan'

const MAX_SEATS = 500

export function Pricing() {
  const { billing, setBilling, seats, setSeats, choosePlan } = usePlan()
  const clamp = (n: number) => Math.min(MAX_SEATS, Math.max(1, Math.round(n) || 1))

  const rate = TEAM_PRICE[billing]
  const yearly = seats * TEAM_PRICE.annual * 12
  const saving = seats * (TEAM_PRICE.monthly - TEAM_PRICE.annual) * 12
  const teamTotal =
    billing === 'annual' ? `${money(yearly)}/yr, save ${money(saving)}` : `${money(seats * rate)}/mo`

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="shell pb-40">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h2 id="pricing-title" className="text-section font-semibold tracking-section text-ink">
            Free for ten people, then priced per seat.
          </h2>
          <p className="mt-5 max-w-[40ch] text-lead text-ink-2">Annual billing takes two months off.</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:col-span-6 lg:justify-end">
          <fieldset className="flex items-center gap-1 rounded-xl border border-rule bg-paper-2 p-1">
            <legend className="visually-hidden">Billing period</legend>
            {(['monthly', 'annual'] as Billing[]).map((b) => (
              <label key={b} className="relative">
                <input
                  type="radio"
                  name="billing"
                  value={b}
                  checked={billing === b}
                  onChange={() => setBilling(b)}
                  className="peer absolute size-px opacity-0"
                />
                <span className="flex h-10 cursor-pointer items-center rounded-lg px-4 text-sm whitespace-nowrap text-muted transition-colors peer-checked:bg-paper-4 peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-focus hover:text-ink-2 motion-reduce:transition-none">
                  {b === 'monthly' ? 'Monthly' : 'Annual'}
                </span>
              </label>
            ))}
          </fieldset>

          <div className="flex items-center gap-3">
            <label htmlFor="seats" className="text-sm text-ink-2">
              Seats
            </label>
            <div className="flex h-12 items-center rounded-xl border border-field bg-paper-2">
              <StepButton label="Remove a seat" disabled={seats <= 1} onClick={() => setSeats(clamp(seats - 1))}>
                <Minus className="size-4" aria-hidden="true" />
              </StepButton>
              <input
                id="seats"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_SEATS}
                value={seats}
                onChange={(e) => setSeats(clamp(Number(e.target.value)))}
                className="h-full w-14 [appearance:textfield] bg-transparent text-center font-mono text-md text-ink tabular-nums outline-2 -outline-offset-2 outline-transparent focus-visible:outline-focus [&::-webkit-inner-spin-button]:appearance-none"
              />
              <StepButton label="Add a seat" disabled={seats >= MAX_SEATS} onClick={() => setSeats(clamp(seats + 1))}>
                <Plus className="size-4" aria-hidden="true" />
              </StepButton>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-4 lg:grid-cols-3">
        <PlanCard
          plan="free"
          name="Free"
          price="$0"
          unit="up to 10 people"
          total={seats > FREE_SEAT_LIMIT ? `${seats} seats needs Team` : ''}
          totalTone={seats > FREE_SEAT_LIMIT ? 'text-amber' : 'text-muted'}
          features={['Unlimited issues', 'Cycles and triage', 'GitHub and GitLab sync']}
          cta="Start free"
          onChoose={choosePlan}
        />
        <PlanCard
          plan="team"
          name="Team"
          price={money(rate)}
          unit={billing === 'annual' ? 'per seat/mo, billed yearly' : 'per seat/mo'}
          total={`${seats} ${seats === 1 ? 'seat' : 'seats'}: ${teamTotal}`}
          totalTone="text-ink-2"
          features={['No seat cap', 'Two-way PR status', 'Auto release notes']}
          cta="Choose Team"
          featured
          onChoose={choosePlan}
        />
        <PlanCard
          plan="enterprise"
          name="Enterprise"
          price="Custom"
          unit="annual contract"
          total=""
          totalTone="text-muted"
          features={['SAML SSO and SCIM', 'Audit log export', 'Data residency']}
          cta="Request Enterprise"
          onChoose={choosePlan}
        />
      </div>
    </section>
  )
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-full w-11 place-items-center rounded-xl text-ink-2 transition-colors hover:bg-paper-4 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:bg-rule-strong disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}

function PlanCard({
  plan,
  name,
  price,
  unit,
  total,
  totalTone,
  features,
  cta,
  featured = false,
  onChoose,
}: {
  plan: PlanKey
  name: string
  price: string
  unit: string
  total: string
  totalTone: string
  features: string[]
  cta: string
  featured?: boolean
  onChoose: (p: PlanKey) => void
}) {
  return (
    <article className={`flex min-w-0 flex-col rounded-2xl p-7 sm:p-8 ${featured ? 'surface-raised' : 'surface'}`}>
      <h3 className="text-title font-semibold tracking-title text-ink">{name}</h3>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className={`text-figure font-medium tracking-tight text-ink ${price.startsWith('$') ? 'font-mono tabular-nums' : 'font-semibold'}`}>{price}</span>
        <span className="text-sm text-muted">{unit}</span>
      </p>
      <p className={`mt-3 min-h-10 font-mono text-xs tabular-nums ${totalTone}`} aria-live="polite">
        {total}
      </p>
      <ul className="mt-6 space-y-3 border-t border-rule pt-6 text-sm text-ink-2">
        {features.map((f) => (
          <li key={f} className="flex gap-3">
            <Check className={`mt-0.5 size-4 shrink-0 ${featured ? 'text-accent' : 'text-muted'}`} aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => onChoose(plan)}
        className={`mt-10 inline-flex h-12 items-center justify-center rounded-xl px-5 text-md font-semibold whitespace-nowrap transition-[background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-px motion-reduce:transition-none ${
          featured
            ? 'bg-primary text-primary-ink hover:bg-primary-hover'
            : 'border border-rule-strong bg-transparent text-ink hover:border-muted hover:bg-paper-4'
        }`}
      >
        {cta}
      </button>
    </article>
  )
}
