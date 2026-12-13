import { KestrelMark } from './marks'

const LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
  { href: '#early-access', label: 'Request access' },
]

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="shell flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
        <div className="max-w-[28ch]">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 rounded-md text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
          >
            <KestrelMark className="size-6" />
            <span className="text-lg font-semibold tracking-title">Kestrel</span>
          </a>
          <p className="mt-3 text-sm text-muted">Issues, cycles and releases for teams that ship every week.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-sm whitespace-nowrap text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-muted motion-reduce:transition-none"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="shell flex flex-col gap-2 border-t border-rule py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>Kestrel is a design preview: the companies, people and quotes on this page are fictional.</p>
        <p className="shrink-0">© 2026 Kestrel</p>
      </div>
    </footer>
  )
}
