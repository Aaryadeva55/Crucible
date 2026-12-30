import { Link } from 'react-router-dom'
import { Badge, Button, Card, CardContent } from '../components/ui'
import { LANGUAGES } from '../utils/constants'

const pipelineSteps = [
  { label: 'Write', detail: 'Monaco editor in 4 languages' },
  { label: 'Queue', detail: 'Async BullMQ job dispatch' },
  { label: 'Execute', detail: 'Isolated Docker containers' },
  { label: 'Verdict', detail: 'Real-time polling & diff' },
]

const highlights = [
  {
    title: 'Focused Problem Solving',
    description:
      'Browse published algorithmic challenges with clear statements, constraints, and worked examples inside a split-pane workspace.',
  },
  {
    title: 'Multi-Language Sandbox',
    description:
      'Submit solutions in C++, Java, Python, or JavaScript. Every run executes inside resource-limited containers with strict timeouts.',
  },
  {
    title: 'History & Statistics',
    description:
      'Review past submissions with pagination and sorting, track accepted problems by difficulty, and author your own challenges.',
  },
]

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="py-16 sm:py-24 border-b border-border">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="accent" dot>
              Competitive Programming Platform
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-text leading-[1.1]">
              Forge sharper problem-solving skills in{' '}
              <span className="text-accent">Crucible</span>.
            </h1>
            <p className="text-base sm:text-lg text-text-muted max-w-xl leading-relaxed">
              Practice curated coding challenges, write solutions in a distraction-free
              editor, and receive deterministic verdicts from an isolated asynchronous
              judging pipeline.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/problems">
                <Button size="lg">Browse Problems</Button>
              </Link>
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Create Account
                </Button>
              </Link>
              <Link
                to="/login"
                className="px-2 text-sm font-medium text-text-muted hover:text-text transition-colors"
              >
                Sign in &rarr;
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="overflow-hidden border-border-strong bg-surface-inset">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                </div>
                <span className="text-[11px] font-mono text-text-subtle">
                  judge-pipeline
                </span>
              </div>
              <CardContent className="space-y-5 p-5">
                <ol className="space-y-3">
                  {pipelineSteps.map((step, index) => (
                    <li
                      key={step.label}
                      className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-text-subtle">
                          0{index + 1}
                        </span>
                        <span className="text-sm font-medium text-text">
                          {step.label}
                        </span>
                      </div>
                      <span className="text-xs text-text-muted truncate">
                        {step.detail}
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-text-subtle">Supported runtimes</span>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGES.map((lang) => (
                      <Badge key={lang.value} variant="default">
                        {lang.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-14 sm:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map((item) => (
            <Card key={item.title} className="bg-surface">
              <CardContent className="p-5 space-y-2">
                <h2 className="text-sm font-semibold text-text">{item.title}</h2>
                <p className="text-sm text-text-muted leading-relaxed">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
