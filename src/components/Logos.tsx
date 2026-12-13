import type { ReactNode } from 'react'

/** Six fictional design-partner companies, each with its own mark and wordmark voice. */
const COMPANIES: { name: string; mark: ReactNode; word: string }[] = [
  {
    name: 'Halyard',
    word: 'text-[1.1875rem] font-semibold tracking-[-0.03em]',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <path d="M11 2.5v15H3.5z" />
        <path d="M13 6.5 20 17.5h-7z" opacity="0.6" />
        <rect x="3" y="19.5" width="18" height="2" rx="1" />
      </svg>
    ),
  },
  {
    name: 'tessel',
    word: 'text-[1.25rem] font-medium tracking-[-0.045em] lowercase',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="4" opacity="0.6" />
        <rect x="3" y="13" width="8" height="8" rx="4" opacity="0.6" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
      </svg>
    ),
  },
  {
    name: 'COLDFRAME',
    word: 'text-[1rem] font-semibold tracking-[0.14em]',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
        <path d="M3.5 20.5 20.5 3.5" />
      </svg>
    ),
  },
  {
    name: 'Ferro',
    word: 'text-[1.3125rem] font-bold tracking-[-0.02em]',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5H2.5A9.5 9.5 0 0 1 12 2.5z" />
        <path d="M2.5 14h19a9.5 9.5 0 0 1-19 0z" opacity="0.6" />
      </svg>
    ),
  },
  {
    name: 'Saltmarsh',
    word: 'text-[1.1875rem] font-normal tracking-[-0.01em]',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="3" rx="1.5" />
        <rect x="5.5" y="10.5" width="13" height="3" rx="1.5" opacity="0.75" />
        <rect x="8.5" y="16" width="7" height="3" rx="1.5" opacity="0.5" />
      </svg>
    ),
  },
  {
    name: 'quillon',
    word: 'text-[1.1875rem] font-semibold tracking-[0.02em] lowercase',
    mark: (
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <path d="M12 2 22 12H12z" />
        <path d="M12 12h10L12 22z" opacity="0.45" />
        <path d="M2 12 12 2v10z" opacity="0.7" />
        <path d="M2 12h10v10z" />
      </svg>
    ),
  },
]

export function Logos() {
  return (
    <figure className="shell m-0 pb-30" aria-labelledby="partners-caption">
      <ul className="grid grid-cols-2 items-center gap-x-6 gap-y-8 border-y border-rule py-10 sm:grid-cols-3 lg:grid-cols-6">
        {COMPANIES.map((c) => (
          <li key={c.name} className="flex items-center justify-center gap-2 text-muted">
            {c.mark}
            <span className={`${c.word} leading-none`}>{c.name}</span>
          </li>
        ))}
      </ul>
      <figcaption id="partners-caption" className="mt-4 text-center text-sm text-muted">
        Design partners in the private preview
      </figcaption>
    </figure>
  )
}
