const LEAD = {
  quote: 'We dropped the Monday standup in our second cycle. The cycle view answers it now.',
  name: 'Hannah Brühl',
  role: 'Engineering manager, Tessel',
}

const MORE = [
  {
    quote: 'PR status lands on the issue before I check. Reviews stopped going stale.',
    name: 'Kwame Asante',
    role: 'Staff engineer, Halyard',
  },
  {
    quote: 'Friday triage takes ten minutes now, and I barely touch the mouse.',
    name: 'Inês Carvalho',
    role: 'Product lead, Saltmarsh',
  },
]

export function Voices() {
  return (
    <section aria-labelledby="voices-title" className="shell pb-44">
      <h2 id="voices-title" className="visually-hidden">
        What design partners say
      </h2>
      <div className="border-t border-rule pt-20">
        <figure className="m-0 max-w-[48rem]">
          <blockquote className="text-[clamp(1.625rem,1.9vw+1.1rem,2.75rem)] leading-[1.2] font-medium tracking-section text-ink">
            <p>&ldquo;{LEAD.quote}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-8 text-sm">
            <span className="block font-medium text-ink">{LEAD.name}</span>
            <span className="text-muted">{LEAD.role}</span>
          </figcaption>
        </figure>
        <div className="mt-24 grid gap-10 border-t border-rule pt-10 md:grid-cols-2 md:gap-16 lg:ml-[calc(100%/12*4)]">
          {MORE.map((t) => (
            <figure key={t.name} className="m-0">
              <blockquote className="text-lg text-ink-2">
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="block font-medium text-ink">{t.name}</span>
                <span className="text-muted">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
