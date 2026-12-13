import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { KestrelMark } from './marks'

const LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-(--z-sticky-nav) border-b backdrop-blur-xl backdrop-saturate-150 transition-colors duration-200 motion-reduce:transition-none ${
        scrolled || open ? 'border-rule bg-veil' : 'border-transparent bg-paper/40'
      }`}
    >
      <a
        href="#main"
        className="absolute top-2 left-4 -translate-y-16 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-ink focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-md text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
          aria-label="Kestrel, back to top"
        >
          <KestrelMark className="size-6" />
          <span className="text-lg font-semibold tracking-title">Kestrel</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-paper-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-ink motion-reduce:transition-none"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="#early-access"
            className="hidden h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-ink transition-[background-color,transform] duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-px motion-reduce:transition-none sm:inline-flex"
          >
            Request access
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-11 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-paper-4 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-rule-strong motion-reduce:transition-none md:hidden"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div id="mobile-nav" hidden={!open} className="border-t border-rule md:hidden">
        <ul className="shell flex flex-col py-3">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex h-12 items-center rounded-lg px-2 text-md text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus active:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="pt-2 pb-1">
            <a
              href="#early-access"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-center rounded-xl bg-primary text-md font-semibold text-primary-ink hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-px"
            >
              Request access
            </a>
          </li>
        </ul>
      </div>
    </header>
  )
}
