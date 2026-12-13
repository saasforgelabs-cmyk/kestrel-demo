import { useRef, useState, type KeyboardEvent } from 'react'
import { RotateCcw } from 'lucide-react'
import { Avatar, KestrelMark, StatusIcon, type Status } from './marks'

type StageKey = 'triage' | 'cycle' | 'review' | 'release'
const STAGES: { key: StageKey; name: string; when: string; glyph: Status; summary: string }[] = [
  { key: 'triage', name: 'Triage', when: 'Mon', glyph: 'todo', summary: 'A Slack thread becomes an issue with a priority in two minutes.' },
  { key: 'cycle', name: 'Cycle', when: 'Mon', glyph: 'progress', summary: 'Pulled into the current cycle with an owner before lunch.' },
  { key: 'review', name: 'Review', when: 'Tue to Thu', glyph: 'review', summary: 'Branch and PR move the status. Nobody touches it.' },
  { key: 'release', name: 'Release', when: 'Fri', glyph: 'done', summary: 'Tagged, written into the changelog, and the reporter hears back.' },
]

type Event = { stage: StageKey; time: string; text: string; by: 'kestrel' | string }
const EVENTS: Event[] = [
  { stage: 'triage', time: 'Mon 09:12', text: 'Opened from a thread in #incidents', by: 'kestrel' },
  { stage: 'triage', time: 'Mon 09:14', text: 'Priority set to Urgent, labelled API', by: 'LS' },
  { stage: 'cycle', time: 'Mon 09:40', text: 'Added to Cycle 24 and assigned to Tobi Okafor', by: 'LS' },
  { stage: 'cycle', time: 'Mon 09:40', text: 'Due date set from the cycle end, Dec 14', by: 'kestrel' },
  { stage: 'review', time: 'Tue 11:05', text: 'Branch pushed, moved to In Progress', by: 'kestrel' },
  { stage: 'review', time: 'Wed 16:30', text: 'PR #1182 opened, moved to In Review', by: 'kestrel' },
  { stage: 'review', time: 'Thu 10:57', text: 'PR merged, moved to Done', by: 'kestrel' },
  { stage: 'release', time: 'Fri 14:00', text: 'Shipped in v2.14.0, changelog line drafted', by: 'kestrel' },
  { stage: 'release', time: 'Fri 14:02', text: 'Reporter notified in the original thread', by: 'kestrel' },
]
const AUTO = EVENTS.filter((e) => e.by === 'kestrel').length

export function Workflow() {
  const [stage, setStage] = useState<StageKey>('review')
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const current = STAGES.find((s) => s.key === stage)!
  const events = EVENTS.filter((e) => e.stage === stage)
  const index = STAGES.findIndex((s) => s.key === stage)
  const next = STAGES[(index + 1) % STAGES.length]

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? STAGES.length - 1 : dir ? (i + dir + STAGES.length) % STAGES.length : -1
    if (to < 0) return
    e.preventDefault()
    setStage(STAGES[to].key)
    tabsRef.current[to]?.focus()
  }

  return (
    <section id="workflow" aria-labelledby="workflow-title" className="shell pb-40">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 id="workflow-title" className="text-section font-semibold tracking-section text-ink lg:col-span-7">
          One issue, from a Slack thread to a tagged release.
        </h2>
        <p className="max-w-[44ch] text-lead text-ink-2 lg:col-span-5">
          Follow KES-204 through one week, stage by stage.
        </p>
      </div>

      <div className="surface mt-14 overflow-hidden rounded-2xl">
        <div role="tablist" aria-label="Stages of KES-204" className="grid grid-cols-2 border-b border-rule md:grid-cols-4">
          {STAGES.map((s, i) => {
            const on = s.key === stage
            const passed = STAGES.findIndex((x) => x.key === stage) >= i
            return (
              <button
                key={s.key}
                ref={(el) => {
                  tabsRef.current[i] = el
                }}
                id={`stage-tab-${s.key}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="stage-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setStage(s.key)}
                onKeyDown={(e) => onKey(e, i)}
                className={`relative flex min-h-20 flex-col items-start justify-center gap-1 border-rule px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus active:bg-paper-4 motion-reduce:transition-none sm:px-7 ${
                  i % 2 === 1 ? 'border-l' : ''
                } ${i > 1 ? 'border-t md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''} ${on ? 'bg-paper-3' : 'hover:bg-paper-3/60'}`}
              >
                <span className="flex items-center gap-2.5">
                  <StatusIcon status={s.glyph} className={`size-4 ${passed ? '' : 'opacity-50'}`} />
                  <span className={`text-md font-medium ${on ? 'text-ink' : 'text-ink-2'}`}>{s.name}</span>
                </span>
                <span className="font-mono text-xs text-muted">{s.when}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent transition-transform duration-300 ease-out motion-reduce:transition-none ${on ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </button>
            )
          })}
        </div>

        <div
          id="stage-panel"
          role="tabpanel"
          aria-labelledby={`stage-tab-${stage}`}
          className="grid min-h-80 gap-10 p-6 sm:p-10 lg:grid-cols-12"
        >
          <div className="flex flex-col lg:col-span-5">
            <p className="flex items-center gap-2.5 text-sm text-muted">
              <StatusIcon status={current.glyph} />
              <span className="font-mono tabular-nums">KES-204</span>
              <span className="truncate">Retry webhook deliveries</span>
            </p>
            <p className="mt-5 max-w-[30ch] text-title font-medium tracking-title text-ink">{current.summary}</p>
            <p className="mt-6 text-sm text-muted">
              Kestrel made <span className="font-mono text-ink-2 tabular-nums">{AUTO}</span> of{' '}
              <span className="font-mono text-ink-2 tabular-nums">{EVENTS.length}</span> updates.
            </p>
            <button
              type="button"
              onClick={() => setStage(next.key)}
              className="mt-8 inline-flex h-11 items-center gap-2 self-start rounded-xl border border-rule-strong px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-muted hover:bg-paper-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none lg:mt-auto"
            >
              {index === STAGES.length - 1 ? (
                <>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Back to {next.name}
                </>
              ) : (
                <>Next: {next.name}</>
              )}
            </button>
          </div>
          <ol className="relative space-y-1 lg:col-span-7" aria-label={`${current.name} activity`}>
            {events.map((e) => (
              <li key={e.time + e.text} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 rounded-xl px-1 py-3 sm:grid-cols-[1.5rem_6.5rem_minmax(0,1fr)]">
                {e.by === 'kestrel' ? (
                  <span className="grid size-6 place-items-center rounded-full border border-rule-strong bg-paper-4 text-ink" title="Kestrel">
                    <KestrelMark className="size-3" />
                    <span className="visually-hidden">Kestrel</span>
                  </span>
                ) : (
                  <Avatar initials={e.by} />
                )}
                <time className="col-start-2 font-mono text-xs leading-6 text-muted tabular-nums sm:col-start-auto">{e.time}</time>
                <span className="col-start-2 text-md text-ink sm:col-start-auto">{e.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
