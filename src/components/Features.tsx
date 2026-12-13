import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, CircleCheck, GitMerge, GitPullRequest, RotateCcw } from 'lucide-react'
import { usePr } from '../pr'
import { PRIORITY_LABEL, PriorityIcon, StatusIcon, type Priority, type Status } from './marks'

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="shell pb-36">
      <div className="max-w-[40rem]">
        <h2 id="features-title" className="text-section font-semibold tracking-section text-ink">
          The tracker updates itself while you work.
        </h2>
        <p className="mt-5 max-w-[46ch] text-lead text-ink-2">
          Cycle progress, PR state, triage and shortcuts. Each panel below is live.
        </p>
      </div>
      <div className="mt-14 grid gap-4 lg:grid-cols-12">
        <Cell className="lg:col-span-7" slot="cycle" title="Cycles that report themselves" line="Progress comes from issue state, not from a standup.">
          <SprintCycle />
        </Cell>
        <Cell className="lg:col-span-5" slot="pull-request" title="PRs move the issue" line="Open, review and merge on GitHub. Kestrel follows.">
          <PullRequest />
        </Cell>
        <Cell className="lg:col-span-5" slot="triage" title="Triage in one pass" line="Set priority, accept into the cycle, move on.">
          <Triage />
        </Cell>
        <Cell className="lg:col-span-7" slot="shortcuts" title="Every action has a key" line="Focus the panel and press C, S, A or P.">
          <Shortcuts />
        </Cell>
      </div>
    </section>
  )
}

function Cell({ className = '', slot, title, line, children }: { className?: string; slot: string; title: string; line: string; children: ReactNode }) {
  return (
    <article className={`surface flex min-w-0 flex-col rounded-2xl p-6 sm:p-8 ${className}`}>
      <h3 className="text-title font-semibold tracking-title text-ink">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{line}</p>
      <div className="mt-8 flex-1" data-slot={slot} aria-label={`Live ${title.toLowerCase()} sample`} role="group">{children}</div>
    </article>
  )
}

/* ---------- Sprint cycle ---------- */

type CycleKey = 23 | 24 | 25
const CYCLES: Record<CycleKey, { when: string; counts: Record<Status, number>; note: string }> = {
  23: { when: 'Nov 17 to 30', counts: { done: 34, review: 0, progress: 0, todo: 0 }, note: 'Closed' },
  24: { when: 'Dec 1 to 14', counts: { done: 18, review: 6, progress: 8, todo: 6 }, note: '4 days left' },
  25: { when: 'Dec 15 to 28', counts: { done: 0, review: 0, progress: 2, todo: 21 }, note: 'Starts Monday' },
}
const ROW_ORDER: { key: Status; label: string; fill: string }[] = [
  { key: 'done', label: 'Done', fill: 'bg-green' },
  { key: 'review', label: 'In Review', fill: 'bg-accent' },
  { key: 'progress', label: 'In Progress', fill: 'bg-amber' },
  { key: 'todo', label: 'Todo', fill: 'bg-muted' },
]

function SprintCycle() {
  const [cycle, setCycle] = useState<CycleKey>(24)
  const rootRef = useRef<HTMLDivElement>(null)
  const data = CYCLES[cycle]
  const total = Object.values(data.counts).reduce((a, b) => a + b, 0)
  const pct = Math.round((data.counts.done / total) * 100)

  // The page's one orchestrated moment: the cycle bars draw in once, when the panel scrolls into view.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let cancelled = false
    let revert: (() => void) | undefined
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(root.querySelectorAll('[data-grow]'), {
          scaleX: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: root, start: 'top 85%', once: true },
        })
      })
      revert = () => mm.revert()
    })
    return () => {
      cancelled = true
      revert?.()
    }
  }, [])

  return (
    <div ref={rootRef}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-figure font-medium tracking-tight text-ink tabular-nums">{pct}%</p>
          <p className="mt-2 text-sm text-muted">
            <span className="font-mono tabular-nums">{data.counts.done}</span> of <span className="font-mono tabular-nums">{total}</span> issues done,{' '}
            {data.when}
          </p>
        </div>
        <div className="flex gap-1 rounded-xl border border-rule p-1" role="group" aria-label="Choose a cycle">
          {([23, 24, 25] as CycleKey[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cycle === c}
              onClick={() => setCycle(c)}
              className="hit h-10 rounded-lg px-3 text-sm whitespace-nowrap text-muted transition-colors hover:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-paper-4 aria-pressed:bg-paper-4 aria-pressed:text-ink motion-reduce:transition-none"
            >
              Cycle <span className="font-mono tabular-nums">{c}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-8 space-y-4">
        {ROW_ORDER.map((r) => {
          const n = data.counts[r.key]
          return (
            <li key={r.key} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-4 text-sm">
              <span className="flex items-center gap-2 text-ink-2">
                <StatusIcon status={r.key} />
                {r.label}
              </span>
              <span className="h-1.5 overflow-hidden rounded-full bg-rule" aria-hidden="true">
                <span data-grow className="block h-full origin-left">
                  <span
                    className={`block h-full origin-left rounded-full ${r.fill} transition-transform duration-500 ease-out motion-reduce:transition-none`}
                    style={{ transform: `scaleX(${total ? n / total : 0})` }}
                  />
                </span>
              </span>
              <span className="text-right font-mono text-ink-2 tabular-nums">{n}</span>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 text-sm text-muted" aria-live="polite">
        Cycle <span className="font-mono tabular-nums">{cycle}</span>: {data.note}
      </p>
    </div>
  )
}

/* ---------- Pull request ---------- */

function PullRequest() {
  const { merged, setMerged } = usePr()
  const status: Status = merged ? 'done' : 'review'
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start gap-3">
        {merged ? (
          <GitMerge className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        ) : (
          <GitPullRequest className="mt-0.5 size-4 shrink-0 text-green" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">
            Retry webhook deliveries with backoff <span className="font-mono font-normal text-muted">#1182</span>
          </p>
          <p className="mt-1 truncate text-xs text-muted">
            <code className="font-mono">tobi/kes-204-webhook-retry</code>
          </p>
        </div>
      </div>
      <ul className="mt-6 divide-y divide-rule border-y border-rule text-sm">
        <CheckRow label="Build" value="1m 52s" />
        <CheckRow label="Tests" value="412 passed" />
        <CheckRow label="Review" value="Approved by Lena S." plain />
      </ul>
      <div className="mt-5 flex items-center gap-2.5 text-sm" aria-live="polite">
        <StatusIcon status={status} />
        <span className="font-mono text-xs text-muted tabular-nums">KES-204</span>
        <span className="text-ink">{merged ? 'Done' : 'In Review'}</span>
        <span className="ml-auto font-mono text-xs text-muted tabular-nums">{merged ? '10:57' : '10:42'}</span>
      </div>
      <div className="mt-auto pt-6">
        {merged ? (
          <button
            type="button"
            onClick={() => setMerged(false)}
            className="inline-flex h-11 items-center gap-2 rounded-xl px-1 text-sm text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-muted motion-reduce:transition-none"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reopen the pull request
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMerged(true)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-rule-strong bg-paper-3 px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-muted hover:bg-paper-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none"
          >
            <GitMerge className="size-4" aria-hidden="true" />
            Merge pull request
          </button>
        )}
      </div>
    </div>
  )
}

function CheckRow({ label, value, plain = false }: { label: string; value: string; plain?: boolean }) {
  return (
    <li className="flex items-center gap-2.5 py-2.5">
      <CircleCheck className="size-4 shrink-0 text-green" aria-hidden="true" />
      <span className="text-ink-2">{label}</span>
      <span className={`ml-auto truncate text-xs text-muted ${plain ? '' : 'font-mono tabular-nums'}`}>{value}</span>
    </li>
  )
}

/* ---------- Triage ---------- */

type Incoming = { id: string; title: string; source: string; priority: Priority }
const RANK: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
const NEXT: Record<Priority, Priority> = { urgent: 'high', high: 'medium', medium: 'low', low: 'urgent' }
const INCOMING: Incoming[] = [
  { id: 'KES-214', title: 'SSO login loops on Safari 18', source: 'Support', priority: 'high' },
  { id: 'KES-213', title: 'Webhook signature fails on retry', source: 'GitHub', priority: 'urgent' },
  { id: 'KES-212', title: 'Export a cycle report as CSV', source: 'Slack', priority: 'low' },
  { id: 'KES-211', title: 'Archive issues idle for 90 days', source: 'Email', priority: 'medium' },
]

function Triage() {
  const [queue, setQueue] = useState<Incoming[]>(INCOMING)
  const [accepted, setAccepted] = useState(0)
  const sorted = [...queue].sort((a, b) => RANK[a.priority] - RANK[b.priority])

  return (
    <div className="flex h-full flex-col">
      <ul className="divide-y divide-rule border-y border-rule">
        {sorted.map((q) => (
          <li key={q.id} className="flex items-center gap-3 py-2">
            <button
              type="button"
              onClick={() => setQueue((l) => l.map((x) => (x.id === q.id ? { ...x, priority: NEXT[x.priority] } : x)))}
              aria-label={`${q.id} priority: ${PRIORITY_LABEL[q.priority]}. Change priority`}
              title={PRIORITY_LABEL[q.priority]}
              className="hit grid size-7 shrink-0 place-items-center rounded-md transition-colors hover:bg-paper-4 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none"
            >
              <PriorityIcon priority={q.priority} />
            </button>
            <span className="hidden font-mono text-xs text-muted tabular-nums sm:inline">{q.id}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-ink">{q.title}</span>
            <span className="hidden text-xs text-muted xl:inline">{q.source}</span>
            <button
              type="button"
              onClick={() => {
                setQueue((l) => l.filter((x) => x.id !== q.id))
                setAccepted((n) => n + 1)
              }}
              aria-label={`Accept ${q.id} into Cycle 24`}
              className="hit grid size-7 shrink-0 place-items-center rounded-md border border-rule text-muted transition-colors hover:border-green hover:text-green focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-paper-4 motion-reduce:transition-none"
            >
              <Check className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
        {queue.length === 0 && (
          <li className="flex items-center justify-between gap-3 py-3 text-sm">
            <span className="text-ink-2">Triage is clear.</span>
            <button
              type="button"
              onClick={() => {
                setQueue(INCOMING)
                setAccepted(0)
              }}
              className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-ink-2 transition-colors hover:bg-paper-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Refill the queue
            </button>
          </li>
        )}
      </ul>
      <p className="mt-auto pt-6 text-sm text-muted" aria-live="polite">
        <span className="font-mono tabular-nums">{queue.length}</span> waiting, <span className="font-mono tabular-nums">{accepted}</span> accepted into Cycle 24
      </p>
    </div>
  )
}

/* ---------- Shortcuts ---------- */

type Shortcut = { id: string; keys: string[]; label: string; match: (e: KeyboardEvent) => boolean }
const SHORTCUTS: Shortcut[] = [
  { id: 'create', keys: ['C'], label: 'Create an issue', match: (e) => e.key.toLowerCase() === 'c' && !e.metaKey && !e.ctrlKey },
  { id: 'status', keys: ['S'], label: 'Change status', match: (e) => e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey },
  { id: 'assign', keys: ['A'], label: 'Assign to someone', match: (e) => e.key.toLowerCase() === 'a' && !e.metaKey && !e.ctrlKey },
  { id: 'priority', keys: ['P'], label: 'Set priority', match: (e) => e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey },
  { id: 'branch', keys: ['⌘', '⇧', '.'], label: 'Copy the branch name', match: (e) => (e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === '.' || e.key === '>') },
  { id: 'cycle', keys: ['⇧', 'C'], label: 'Move to next cycle', match: (e) => e.shiftKey && e.key.toLowerCase() === 'c' },
]

function Shortcuts() {
  const [active, setActive] = useState<string | null>(null)
  const label = SHORTCUTS.find((s) => s.id === active)?.label

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Shift+C wins over C, so test the longer chords first.
    const hit = [...SHORTCUTS].reverse().find((s) => s.match(e))
    if (hit) {
      e.preventDefault()
      setActive(hit.id)
    }
  }

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Shortcut tester. Press C, S, A or P while this panel has focus"
      onKeyDown={onKeyDown}
      className="group/keys rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
    >
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {SHORTCUTS.map((s) => {
          const on = active === s.id
          return (
            <li key={s.id} className="border-b border-rule">
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setActive(s.id)}
                aria-pressed={on}
                className="flex h-12 w-full items-center justify-between gap-4 text-left text-sm text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-ink aria-pressed:text-ink motion-reduce:transition-none"
              >
                <span className="truncate">{s.label}</span>
                <span className="flex shrink-0 gap-1">
                  {s.keys.map((k) => (
                    <kbd
                      key={k}
                      className={`grid h-7 min-w-7 place-items-center rounded-md border px-1.5 font-mono text-xs transition-[background-color,border-color,color,transform] duration-150 motion-reduce:transition-none ${
                        on ? 'translate-y-px border-accent bg-accent-soft text-ink' : 'border-rule-strong bg-paper-3 text-ink-2'
                      }`}
                    >
                      {k}
                    </kbd>
                  ))}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {label ? `Ran: ${label}` : 'Waiting for a key'}
      </p>
    </div>
  )
}
