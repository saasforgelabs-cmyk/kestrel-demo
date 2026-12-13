type MarkProps = { className?: string }

/** Kestrel: an upright stroke and a swept wing, reading as a K. */
export function KestrelMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <rect x="3.5" y="3" width="3.6" height="18" rx="0.9" />
      <path d="M9.4 11.4 20.6 3v6.1l-7.4 4.3z" />
      <path d="M12.2 14.6h3.9l4.5 6.4h-3.9z" opacity="0.62" />
    </svg>
  )
}

export type Status = 'todo' | 'progress' | 'review' | 'done'

export const STATUS_LABEL: Record<Status, string> = {
  todo: 'Todo',
  progress: 'In Progress',
  review: 'In Review',
  done: 'Done',
}

const STATUS_TONE: Record<Status, string> = {
  todo: 'text-muted',
  progress: 'text-amber',
  review: 'text-accent',
  done: 'text-green',
}

/** Status glyphs: an open ring that fills as work moves forward. */
export function StatusIcon({ status, className = 'size-3.5' }: { status: Status; className?: string }) {
  const tone = STATUS_TONE[status]
  return (
    <svg viewBox="0 0 14 14" className={`${className} ${tone} shrink-0`} aria-hidden="true">
      {status === 'todo' && (
        <circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.2 1.6" />
      )}
      {status === 'progress' && (
        <>
          <circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 3.2a3.8 3.8 0 0 1 0 7.6z" fill="currentColor" />
        </>
      )}
      {status === 'review' && (
        <>
          <circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 3.2a3.8 3.8 0 1 1-3.8 3.8H7z" fill="currentColor" />
        </>
      )}
      {status === 'done' && (
        <>
          <circle cx="7" cy="7" r="6.4" fill="currentColor" />
          <path d="m4.3 7.1 1.8 1.8 3.6-3.7" fill="none" className="stroke-paper" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

export type Priority = 'urgent' | 'high' | 'medium' | 'low'

export const PRIORITY_LABEL: Record<Priority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/** Priority glyphs: a filled square for urgent, signal bars for the rest. */
export function PriorityIcon({ priority, className = 'size-3.5' }: { priority: Priority; className?: string }) {
  if (priority === 'urgent') {
    return (
      <svg viewBox="0 0 14 14" className={`${className} shrink-0 text-red`} aria-hidden="true">
        <rect x="1" y="1" width="12" height="12" rx="3" fill="currentColor" />
        <rect x="6.25" y="3.5" width="1.5" height="4.5" rx="0.75" className="fill-paper" />
        <rect x="6.25" y="9.2" width="1.5" height="1.5" rx="0.75" className="fill-paper" />
      </svg>
    )
  }
  const lit = priority === 'high' ? 3 : priority === 'medium' ? 2 : 1
  return (
    <svg viewBox="0 0 14 14" className={`${className} shrink-0`} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={1.5 + i * 4}
          y={9 - i * 3}
          width="3"
          height={4 + i * 3}
          rx="0.8"
          className={i < lit ? 'fill-ink-2' : 'fill-rule-strong'}
        />
      ))}
    </svg>
  )
}

/** Two-letter avatar; tone picked from the person so the list reads at a glance. */
export function Avatar({ initials, className = 'size-6' }: { initials: string; className?: string }) {
  return (
    <span
      className={`${className} inline-grid shrink-0 place-items-center rounded-full border border-rule-strong bg-paper-4 font-sans text-[0.6875rem] font-semibold text-ink-2`}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}
