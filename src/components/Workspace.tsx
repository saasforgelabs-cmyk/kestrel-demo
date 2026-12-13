import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { CircleCheck, CornerDownLeft, GitMerge, Hash, ListFilter, Mail, Plus, Search } from 'lucide-react'
import { usePr } from '../pr'
import { Avatar, KestrelMark, STATUS_LABEL, StatusIcon, type Status } from './marks'

type Issue = {
  id: string
  title: string
  status: Status
  label: string
  assignee: string
  updated: string
  via?: string
}

const SEED: Issue[] = [
  { id: 'KES-204', title: 'Retry webhook deliveries with exponential backoff', status: 'progress', label: 'API', assignee: 'TO', updated: '2m' },
  { id: 'KES-201', title: 'Cycle burn-up chart drops weekend commits', status: 'review', label: 'Web', assignee: 'LS', updated: '14m' },
  { id: 'KES-199', title: 'Partition the audit log table by month', status: 'progress', label: 'Infra', assignee: 'RK', updated: '1h' },
  { id: 'KES-197', title: 'Command menu forgets recently viewed issues', status: 'todo', label: 'Web', assignee: 'AN', updated: '3h' },
  { id: 'KES-193', title: 'Slack digest posts twice after a DST change', status: 'review', label: 'Slack', assignee: 'HB', updated: '5h' },
  { id: 'KES-195', title: 'Release notes skip reverted commits', status: 'review', label: 'Releases', assignee: 'LS', updated: '8h' },
  { id: 'KES-190', title: 'Rate-limit the public issues API per token', status: 'todo', label: 'API', assignee: 'AN', updated: '9h' },
  { id: 'KES-188', title: 'Sign release tags in the deploy pipeline', status: 'done', label: 'Infra', assignee: 'RK', updated: '1d' },
  { id: 'KES-186', title: 'Paginate GitLab merge request sync', status: 'done', label: 'GitLab', assignee: 'TO', updated: '2d' },
]

/** The issue PR #1182 closes. */
const PR_ISSUE = 'KES-204'

type Filter = 'all' | Exclude<Status, 'todo'>
const FILTERS: { key: Filter; label: string; keywords: string }[] = [
  { key: 'all', label: 'All', keywords: 'all issues everything list show reset clear filters' },
  { key: 'progress', label: 'In Progress', keywords: 'progress in progress doing started active wip working' },
  { key: 'review', label: 'In Review', keywords: 'review in review reviewing pending awaiting pull request pr' },
  { key: 'done', label: 'Done', keywords: 'done complete completed finished closed shipped resolved' },
]
const STATUSES: Status[] = ['todo', 'progress', 'review', 'done']

const SECTIONS: { id: string; name: string; keywords: string }[] = [
  { id: 'features', name: 'Features', keywords: 'features capabilities bento cycles sprint triage shortcuts keyboard panels' },
  { id: 'workflow', name: 'Workflow', keywords: 'workflow process stages lifecycle release timeline how it works' },
  { id: 'pricing', name: 'Pricing', keywords: 'pricing price prices plans plan cost billing seats annual monthly free team enterprise' },
  { id: 'faq', name: 'FAQ', keywords: 'faq questions help answers support import jira seats export' },
]

const noopSubscribe = () => () => {}
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Command = {
  id: string
  group: 'Commands' | 'Issues'
  label: string
  /** Extra words the search matches, so synonyms reach the command. */
  keywords: string
  icon: ReactNode
  /** Shown before the label (issue IDs). */
  lead?: string
  /** Shown after the label (counts, shortcuts, state). */
  meta?: string
  /** The command moves focus itself, so the menu must not hand it back to its trigger. */
  movesFocus?: boolean
  run: () => void
}

export function Workspace() {
  const { merged, setMerged } = usePr()
  const [issues, setIssues] = useState<Issue[]>(SEED)
  const [filter, setFilter] = useState<Filter>('all')
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [inView, setInView] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  // Mac shows ⌘, everyone else Ctrl. The server render (and hydration) uses ⌘.
  const modKey = useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'),
    () => '⌘',
  )

  // PR #1182 is shared with the Features card: when it merges or reopens anywhere, KES-204 follows.
  const [seenMerged, setSeenMerged] = useState(merged)
  if (merged !== seenMerged) {
    setSeenMerged(merged)
    setIssues((list) =>
      list.map((i) =>
        i.id !== PR_ISSUE
          ? i
          : merged
            ? { ...i, status: 'done', via: 'PR #1182', updated: 'now' }
            : { ...i, status: 'review', via: undefined, updated: 'now' },
      ),
    )
  }

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: issues.length, progress: 0, review: 0, done: 0 }
    issues.forEach((i) => {
      if (i.status !== 'todo') c[i.status] += 1
    })
    return c
  }, [issues])

  const visible = filter === 'all' ? issues : issues.filter((i) => i.status === filter)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // ⌘K / Ctrl+K opens the menu while the preview is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && inView) {
        e.preventDefault()
        setMenuFor(null)
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inView])

  // Close the status menu on outside click or Escape.
  useEffect(() => {
    if (!menuFor) return
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-status-menu]')) setMenuFor(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuFor(null)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuFor])

  const setStatus = useCallback((id: string, status: Status) => {
    setIssues((list) => list.map((i) => (i.id === id ? { ...i, status, updated: 'now' } : i)))
    setMenuFor(null)
    setHighlight(id)
  }, [])

  // The headline's claim, as a control: merging the PR moves its issue without anyone touching it.
  const togglePr = useCallback(() => {
    const next = !merged
    setMerged(next)
    setMenuFor(null)
    setFilter((f) => (f === 'all' || f === (next ? 'done' : 'review') ? f : 'all'))
    setHighlight(PR_ISSUE)
  }, [merged, setMerged])

  const commands: Command[] = useMemo(() => {
    const list: Command[] = FILTERS.map((f) => ({
      id: `filter-${f.key}`,
      group: 'Commands',
      label: f.key === 'all' ? 'Filter: All issues' : `Filter: ${f.label}`,
      keywords: `filter show status tab ${f.keywords}`,
      icon: f.key === 'all' ? <ListFilter className="size-3.5" aria-hidden="true" /> : <StatusIcon status={f.key} />,
      meta: filter === f.key ? 'Showing' : String(counts[f.key]),
      run: () => {
        setFilter(f.key)
        setHighlight(null)
      },
    }))
    SECTIONS.forEach((s) =>
      list.push({
        id: `section-${s.id}`,
        group: 'Commands',
        label: `Jump to ${s.name}`,
        keywords: `jump go scroll section page navigate ${s.keywords}`,
        icon: <Hash className="size-3.5" aria-hidden="true" />,
        movesFocus: true,
        run: () => {
          const el = document.getElementById(s.id)
          if (!el) return
          el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
          // Land keyboard and screen-reader users on the section's heading too.
          const head = el.querySelector<HTMLElement>('h2')
          if (head) {
            head.tabIndex = -1
            head.focus({ preventScroll: true })
          }
        },
      }),
    )
    list.push({
      id: 'early-access',
      group: 'Commands',
      label: 'Request early access',
      keywords: 'access early request signup sign up join waitlist wait list email invite beta trial start',
      icon: <Mail className="size-3.5" aria-hidden="true" />,
      movesFocus: true,
      run: () => {
        const input = document.getElementById('early-email')
        const target = input ?? document.getElementById('early-access')
        target?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' })
        ;(input ?? target)?.focus({ preventScroll: true })
      },
    })
    list.push({
      id: 'toggle-pr',
      group: 'Commands',
      label: merged ? 'Reopen pull request #1182' : 'Merge pull request #1182',
      keywords: 'merge merged unmerge reopen revert undo toggle pr pull request github branch 1182 kes-204 webhook',
      icon: <GitMerge className="size-3.5" aria-hidden="true" />,
      meta: merged ? 'Merged' : 'Open',
      run: togglePr,
    })
    list.push({
      id: 'create',
      group: 'Commands',
      label: 'Create issue in Cycle 24',
      keywords: 'new create add issue ticket bug task report file',
      icon: <Plus className="size-3.5" aria-hidden="true" />,
      meta: 'C',
      run: () => {
        const id = `KES-${Math.max(204, ...issues.map((i) => Number(i.id.slice(4)))) + 1}`
        setIssues((l) => [{ id, title: 'Untitled issue', status: 'todo', label: 'Triage', assignee: 'YU', updated: 'now' }, ...l])
        setFilter('all')
        setHighlight(id)
      },
    })
    const lit = issues.find((i) => i.id === highlight)
    if (lit && lit.status !== 'done') {
      list.push({
        id: 'done-highlighted',
        group: 'Commands',
        label: `Move ${lit.id} to Done`,
        keywords: 'done complete finish close resolve mark status',
        icon: <CircleCheck className="size-3.5" aria-hidden="true" />,
        run: () => setStatus(lit.id, 'done'),
      })
    }
    issues.forEach((i) =>
      list.push({
        id: `issue-${i.id}`,
        group: 'Issues',
        label: i.title,
        keywords: `${i.id} ${i.label} ${STATUS_LABEL[i.status]} issue open view ${i.via ?? ''}`,
        icon: <StatusIcon status={i.status} />,
        lead: i.id,
        run: () => {
          setFilter('all')
          setHighlight(i.id)
        },
      }),
    )
    return list
  }, [counts, issues, highlight, merged, filter, togglePr, setStatus])

  const closePalette = (restoreFocus = true) => {
    setPaletteOpen(false)
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }))
  }

  return (
    <figure
      ref={rootRef}
      data-slot="product"
      aria-label="Interactive preview of a Kestrel cycle: filter the list, change a status, or open the command menu"
      className="surface-raised relative m-0 overflow-hidden rounded-2xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5 text-sm">
          <KestrelMark className="size-4 shrink-0 text-ink" />
          <span className="truncate font-medium text-ink">Platform</span>
          <span className="text-muted" aria-hidden="true">/</span>
          <span className="truncate text-ink-2">Cycle 24</span>
        </div>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setMenuFor(null)
            setPaletteOpen(true)
          }}
          aria-haspopup="dialog"
          aria-expanded={paletteOpen}
          className="hit flex h-8 shrink-0 items-center gap-2 rounded-lg border border-rule bg-paper-2 pr-1.5 pl-2.5 text-sm text-ink-2 transition-colors hover:border-rule-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-paper-4 motion-reduce:transition-none"
        >
          <Search className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Quick command</span>
          <kbd className="rounded-md border border-rule bg-paper-4 px-1.5 py-0.5 font-mono text-xs text-ink-2 tabular-nums">
            {modKey} K
          </kbd>
        </button>
      </div>

      <div role="group" aria-label="Filter issues by status" className="flex gap-1 overflow-x-auto border-b border-rule px-3 py-2">
        {FILTERS.map((f) => {
          const on = filter === f.key
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFilter(f.key)
                setHighlight(null)
              }}
              className={`hit flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none ${
                on ? 'bg-paper-4 text-ink' : 'text-muted hover:bg-paper-4/60 hover:text-ink-2 active:bg-paper-4'
              }`}
            >
              {f.label}
              <span className="font-mono text-xs text-muted tabular-nums">{counts[f.key]}</span>
            </button>
          )
        })}
      </div>

      <ul className="min-h-[25.5rem] py-1" aria-live="polite">
        {visible.map((issue, idx) => (
          <IssueRow
            key={issue.id}
            issue={issue}
            lit={highlight === issue.id}
            menuOpen={menuFor === issue.id}
            openUp={idx >= Math.max(visible.length - 3, 3)}
            onToggleMenu={() => setMenuFor((m) => (m === issue.id ? null : issue.id))}
            onPick={(s) => setStatus(issue.id, s)}
          />
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-muted">Nothing here yet. Move an issue to this status from its icon.</li>
        )}
      </ul>

      <div className="flex items-center justify-between gap-3 border-t border-rule px-4 py-2.5 text-xs text-muted">
        <span>
          <span className="font-mono tabular-nums">{visible.length}</span> of <span className="font-mono tabular-nums">{issues.length}</span> issues
        </span>
        <button
          type="button"
          onClick={togglePr}
          aria-pressed={merged}
          title={merged ? 'Reopen pull request #1182' : 'Merge pull request #1182'}
          className={`hit flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-paper-4 motion-reduce:transition-none ${
            merged ? 'border-transparent text-green hover:border-rule' : 'border-rule text-ink-2 hover:border-rule-strong hover:text-ink'
          }`}
        >
          <GitMerge className="size-3.5" aria-hidden="true" />
          {merged ? 'Merged' : 'Merge PR'} <span className="font-mono tabular-nums">#1182</span>
        </button>
      </div>

      {paletteOpen && <CommandPalette commands={commands} onClose={closePalette} />}
    </figure>
  )
}

function IssueRow({
  issue,
  lit,
  menuOpen,
  openUp,
  onToggleMenu,
  onPick,
}: {
  issue: Issue
  lit: boolean
  menuOpen: boolean
  openUp: boolean
  onToggleMenu: () => void
  onPick: (s: Status) => void
}) {
  const rowRef = useRef<HTMLLIElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (lit) rowRef.current?.scrollIntoView({ block: 'nearest' })
  }, [lit])

  return (
    <li
      ref={rowRef}
      data-lit={lit || undefined}
      className="group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-paper-4/50 data-[lit]:bg-accent-soft motion-reduce:transition-none sm:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto_2.5rem]"
    >
      <div className="relative" data-status-menu>
        <button
          type="button"
          onClick={onToggleMenu}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? menuId : undefined}
          aria-label={`${issue.id} status: ${STATUS_LABEL[issue.status]}. Change status`}
          className="hit grid size-6 place-items-center rounded-md transition-colors hover:bg-paper-4 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none"
        >
          <StatusIcon status={issue.status} />
        </button>
        {menuOpen && (
          <ul
            id={menuId}
            role="menu"
            aria-label={`Set status for ${issue.id}`}
            className={`surface-raised absolute left-0 z-(--z-dropdown) w-44 rounded-xl p-1 ${openUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}
          >
            {STATUSES.map((s) => (
              <li key={s} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={issue.status === s}
                  autoFocus={issue.status === s}
                  onClick={() => onPick(s)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      e.preventDefault()
                      const items = Array.from(e.currentTarget.closest('[role=menu]')!.querySelectorAll<HTMLButtonElement>('button'))
                      const i = items.indexOf(e.currentTarget)
                      items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus()
                    }
                  }}
                  className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm text-ink-2 hover:bg-paper-4 hover:text-ink focus-visible:bg-paper-4 focus-visible:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus aria-checked:text-ink"
                >
                  <StatusIcon status={s} />
                  {STATUS_LABEL[s]}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className="hidden w-[4.25rem] font-mono text-xs text-muted tabular-nums sm:inline">{issue.id}</span>
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate text-sm text-ink">{issue.title}</span>
        {issue.via && (
          <span className="hidden shrink-0 items-center gap-1 text-xs text-green md:inline-flex">
            <GitMerge className="size-3" aria-hidden="true" />
            via {issue.via}
          </span>
        )}
      </span>
      <span className="hidden rounded-full border border-rule px-2 py-0.5 text-xs text-ink-2 sm:inline">{issue.label}</span>
      <Avatar initials={issue.assignee} />
      <span className="hidden text-right font-mono text-xs text-muted tabular-nums sm:inline">{issue.updated}</span>
    </li>
  )
}

/**
 * Every word typed must appear somewhere in the label, keywords or meta.
 * Results rank by how well the label itself matches; commands always sit above issues.
 */
function search(commands: Command[], query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return commands
  const tokens = q.split(/\s+/)
  const scored: { c: Command; score: number; order: number }[] = []
  commands.forEach((c, order) => {
    const label = c.label.toLowerCase()
    const hay = `${label} ${c.lead ?? ''} ${c.meta ?? ''} ${c.keywords}`.toLowerCase()
    if (!tokens.every((t) => hay.includes(t))) return
    const words = hay.split(/[\s:#/,]+/)
    const labelWords = label.split(/[\s:#/,]+/)
    let score = 0
    if (label.startsWith(q)) score += 6
    tokens.forEach((t) => {
      if (labelWords.some((w) => w.startsWith(t))) score += 3
      else if (words.some((w) => w.startsWith(t))) score += 2
      else score += 1
    })
    scored.push({ c, score, order })
  })
  return scored
    .sort((a, b) => (a.c.group === b.c.group ? b.score - a.score || a.order - b.order : a.c.group === 'Commands' ? -1 : 1))
    .map((s) => s.c)
}

const SUGGESTIONS = ['new', 'pricing', 'merge', 'done']

function CommandPalette({
  commands,
  onClose,
}: {
  commands: Command[]
  onClose: (restoreFocus?: boolean) => void
}) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  const results = useMemo(() => search(commands, query), [commands, query])

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    listRef.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' })
  }, [active, results])

  const run = (c: Command | undefined) => {
    if (!c) return
    onClose(!c.movesFocus)
    c.run()
  }

  const move = (d: number) => setActive((a) => (results.length ? (a + d + results.length) % results.length : 0))

  const type = (value: string) => {
    setQuery(value)
    setActive(0)
  }

  return (
    <div
      className="absolute inset-0 z-(--z-modal) flex items-start justify-center bg-veil p-3 pt-10 backdrop-blur-[2px] sm:pt-14"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-label="Quick command" className="surface-raised w-full max-w-md overflow-hidden rounded-xl">
        <div className="flex items-center gap-2.5 border-b border-rule px-3.5">
          <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
            aria-label="Search issues or run a command"
            placeholder="Search issues or run a command"
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
                e.preventDefault()
                move(1)
              } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
                e.preventDefault()
                move(-1)
              } else if (e.key === 'Home' && !query) {
                e.preventDefault()
                setActive(0)
              } else if (e.key === 'End' && !query) {
                e.preventDefault()
                setActive(results.length - 1)
              } else if (e.key === 'Enter') {
                e.preventDefault()
                run(results[active])
              } else if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
              }
            }}
            className="h-12 w-full min-w-0 bg-transparent text-sm text-ink outline-none"
          />
          <kbd className="shrink-0 rounded-md border border-rule bg-paper-4 px-1.5 py-0.5 font-mono text-xs text-muted">Esc</kbd>
        </div>
        <ul ref={listRef} id={listId} role="listbox" aria-label="Commands and issues" className="max-h-[17rem] overflow-y-auto p-1.5">
          {results.map((c, i) => {
            const head = i === 0 || results[i - 1].group !== c.group
            return (
              <li key={c.id} role="none">
                {head && (
                  <p className="px-2 pt-2 pb-1 text-xs text-muted" aria-hidden="true">
                    {c.group}
                  </p>
                )}
                <div
                  id={`${listId}-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-active={i === active || undefined}
                  onPointerMove={() => setActive(i)}
                  onClick={() => run(c)}
                  className="flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm text-ink-2 data-[active]:bg-paper-4 data-[active]:text-ink"
                >
                  <span className="grid size-4 shrink-0 place-items-center text-muted">{c.icon}</span>
                  {c.lead && <span className="w-[4.25rem] shrink-0 font-mono text-xs text-muted tabular-nums">{c.lead}</span>}
                  <span className="min-w-0 flex-1 truncate">{c.label}</span>
                  {c.meta && (
                    <span className={`shrink-0 text-xs text-muted ${/^\w$|^\d+$/.test(c.meta) ? 'font-mono tabular-nums' : ''}`}>{c.meta}</span>
                  )}
                  {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-muted" aria-hidden="true" />}
                </div>
              </li>
            )
          })}
          {results.length === 0 && (
            <li role="none" className="px-2 py-5 text-center text-sm text-muted">
              <p>Nothing matches &ldquo;{query.trim()}&rdquo;.</p>
              <p className="mt-3 flex flex-wrap justify-center gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      type(s)
                      inputRef.current?.focus()
                    }}
                    className="h-8 rounded-lg border border-rule px-2.5 text-xs text-ink-2 transition-colors hover:border-rule-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus active:bg-paper-4 motion-reduce:transition-none"
                  >
                    Try {s}
                  </button>
                ))}
              </p>
            </li>
          )}
        </ul>
        <div className="flex items-center justify-between border-t border-rule px-3.5 py-2 text-xs text-muted">
          <span>
            <kbd className="font-mono">↑↓</kbd> to move, <kbd className="font-mono">↵</kbd> to run
          </span>
          <span aria-live="polite">
            <span className="font-mono tabular-nums">{results.length}</span> {results.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  )
}
