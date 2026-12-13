import { useId, useRef, useState, type FormEvent } from 'react'
import { Check, GitPullRequest, LoaderCircle, X } from 'lucide-react'
import { PLAN_NAME, TEAM_PRICE, usePlan, type PlanKey } from '../plan'
import { Workspace } from './Workspace'

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="shell grid items-center gap-12 pt-10 pb-24 sm:pt-14 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:py-12"
    >
      <div className="min-w-0">
        <h1
          id="hero-title"
          className="max-w-[12ch] text-display font-semibold tracking-display text-ink"
        >
          Ship software without the status meetings.
        </h1>
        <p className="mt-6 max-w-[38ch] text-lead text-ink-2">
          Issues, cycles and releases that update themselves from your pull requests.
        </p>
        <EarlyAccessForm />
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span>Syncs with GitHub, GitLab &amp; Slack</span>
          <span className="hidden h-3.5 w-px bg-rule-strong sm:block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <GitPullRequest className="size-3.5" aria-hidden="true" />
            Two-way PR status
          </span>
        </p>
      </div>
      <Workspace />
    </section>
  )
}

const ENDPOINT: string = import.meta.env.VITE_EARLY_ACCESS_ENDPOINT ?? ''
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Phase = 'idle' | 'loading' | 'saved' | 'sent'

function EarlyAccessForm() {
  const { plan, billing, seats, setPlan } = usePlan()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [failed, setFailed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const helpId = useId()

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) {
      setError('Enter your work email to request access.')
      inputRef.current?.focus()
      return
    }
    if (!EMAIL.test(value)) {
      setError('That address looks incomplete. Write it as name@company.com.')
      inputRef.current?.focus()
      return
    }
    setError('')
    setFailed(false)
    setPhase('loading')
    const payload = { email: value, plan: plan ?? 'unspecified', billing, seats, at: new Date().toISOString() }
    try {
      if (ENDPOINT) {
        const res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(String(res.status))
        setPhase('sent')
      } else {
        // No endpoint wired yet: keep the request in this browser and say so plainly.
        await new Promise((r) => setTimeout(r, 650))
        const key = 'kestrel:early-access'
        const prior = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown[]
        localStorage.setItem(key, JSON.stringify([...prior, payload]))
        setPhase('saved')
      }
    } catch {
      setPhase('idle')
      setFailed(true)
    }
  }

  if (phase === 'saved' || phase === 'sent') {
    return (
      <div id="early-access" role="status" className="mt-8 flex max-w-[30rem] items-start gap-3 border-l-2 border-green py-1 pl-4">
        <Check className="mt-0.5 size-4 shrink-0 text-green" aria-hidden="true" />
        <div className="min-w-0 text-sm">
          <p className="font-medium text-ink">
            {phase === 'sent' ? 'Request received' : 'Request saved'}
            {plan ? ` for the ${PLAN_NAME[plan]} plan` : ''}
          </p>
          <p className="mt-1 break-words text-ink-2">
            {phase === 'sent'
              ? `We will write to ${email.trim()} when your workspace is ready.`
              : `Stored in this browser for ${email.trim()}. This preview is not connected to a mailing list, so nothing was sent.`}
          </p>
          <button
            type="button"
            onClick={() => {
              setPhase('idle')
              setEmail('')
              requestAnimationFrame(() => inputRef.current?.focus())
            }}
            className="mt-3 rounded-sm text-sm font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-ink-2 motion-reduce:transition-none"
          >
            Use another address
          </button>
        </div>
      </div>
    )
  }

  const busy = phase === 'loading'

  return (
    <form
      id="early-access"
      data-endpoint={ENDPOINT}
      noValidate
      onSubmit={submit}
      className="mt-8 max-w-[30rem] scroll-mt-32"
      aria-describedby={helpId}
    >
      {plan && <PlanSwitcher plan={plan} billing={billing} seats={seats} onPick={setPlan} />}
      <label htmlFor="early-email" className="visually-hidden">
        Work email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id="early-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          disabled={busy}
          aria-invalid={error ? true : undefined}
          aria-describedby={helpId}
          onChange={(e) => {
            setEmail(e.target.value)
            if (error) setError('')
          }}
          className="h-12 w-full min-w-0 rounded-xl sm:w-auto sm:flex-1 border border-field bg-paper-2 px-4 text-md text-ink outline-2 -outline-offset-1 outline-transparent transition-colors placeholder:text-muted hover:border-muted focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-error motion-reduce:transition-none"
        />
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy || undefined}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-md font-semibold whitespace-nowrap text-primary-ink transition-[background-color,transform] duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70 motion-reduce:transition-none"
        >
          {busy && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {busy ? 'Requesting' : 'Request early access'}
        </button>
      </div>
      <p id={helpId} aria-live="polite" className={`mt-2 min-h-5 text-sm ${error || failed ? 'text-error' : 'text-muted'}`}>
        {error || (failed ? 'That did not go through. Check your connection and try again.' : '')}
      </p>
    </form>
  )
}

function PlanSwitcher({
  plan,
  billing,
  seats,
  onPick,
}: {
  plan: PlanKey
  billing: 'monthly' | 'annual'
  seats: number
  onPick: (p: PlanKey | null) => void
}) {
  const detail =
    plan === 'team'
      ? `${seats} ${seats === 1 ? 'seat' : 'seats'}, $${TEAM_PRICE[billing]}/seat ${billing === 'annual' ? 'billed yearly' : 'monthly'}`
      : plan === 'free'
        ? 'Up to 10 seats'
        : 'Annual contract'
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 transition-[opacity,transform] duration-300 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none">
      <fieldset className="flex items-center gap-0.5 rounded-full border border-rule bg-paper-2 p-0.5">
        <legend className="visually-hidden">Plan for this request</legend>
        {(Object.keys(PLAN_NAME) as PlanKey[]).map((k) => (
          <label key={k} className="relative">
            <input
              type="radio"
              name="plan"
              value={k}
              checked={plan === k}
              onChange={() => onPick(k)}
              className="peer absolute size-px opacity-0"
            />
            <span className="flex h-8 cursor-pointer items-center rounded-full px-3 text-sm text-muted transition-colors peer-checked:bg-paper-4 peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-focus hover:text-ink-2 motion-reduce:transition-none">
              {PLAN_NAME[k]}
            </span>
          </label>
        ))}
      </fieldset>
      <span className="font-mono text-xs text-muted tabular-nums">{detail}</span>
      <button
        type="button"
        onClick={() => onPick(null)}
        aria-label="Clear the selected plan"
        className="hit grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-paper-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
