import { Plus } from 'lucide-react'

const QA = [
  {
    q: 'How does the GitHub and GitLab sync work?',
    a: 'Install the app on your organisation, then put an issue ID such as KES-142 in a branch name or PR title. Opening the PR moves the issue to In Review, merging moves it to Done, and status changes in Kestrel post back to the PR.',
  },
  {
    q: 'Can we import from Jira?',
    a: 'Yes. The importer maps projects, statuses, assignees and comments, and keeps the original keys searchable. Run it into a sandbox workspace first and compare before you switch.',
  },
  {
    q: 'What counts as a seat?',
    a: 'Anyone who can create or edit issues. People who only read and comment are free on every plan.',
  },
  {
    q: 'Can we export our data?',
    a: 'Export everything to CSV or JSON at any time, on any plan, with comments and full history.',
  },
  {
    q: 'When does early access open?',
    a: 'We bring teams on in small groups each week, in the order requests arrive. Each team gets a workspace link and a migration call when its turn comes.',
  },
]

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="shell pb-40">
      <div className="grid gap-10 lg:grid-cols-12">
        <h2 id="faq-title" className="text-section font-semibold tracking-section text-ink lg:col-span-5">
          What teams ask before moving to Kestrel.
        </h2>
        <div className="border-t border-rule lg:col-span-7">
          {QA.map((item) => (
            <details key={item.q} name="faq" className="group border-b border-rule">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 rounded-lg py-4 text-lg font-medium text-ink transition-colors hover:text-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:text-muted motion-reduce:transition-none">
                {item.q}
                <Plus
                  className="size-5 shrink-0 text-muted transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-[62ch] pb-6 text-md text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
