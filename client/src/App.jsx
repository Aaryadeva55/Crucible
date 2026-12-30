import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  ErrorAlert,
  Input,
  Modal,
  Pagination,
  Select,
  Spinner,
  Textarea,
} from './components/ui'
import {
  DIFFICULTIES,
  DIFFICULTY_BADGE_VARIANT,
  LANGUAGES,
  SUBMISSION_STATUS,
} from './utils/constants'

export default function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [showError, setShowError] = useState(true)
  const [page, setPage] = useState(1)
  const [language, setLanguage] = useState('cpp')

  return (
    <div className="min-h-screen bg-canvas text-text">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/15 border border-accent/35 text-accent font-mono text-sm font-bold">
              C
            </span>
            <span className="text-sm font-semibold tracking-tight">Crucible</span>
            <Badge variant="default">Milestone 1</Badge>
          </div>
          <span className="text-xs text-text-subtle font-mono">
            Design System &amp; Setup
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            Crucible Design System
          </h1>
          <p className="mt-1.5 text-sm text-text-muted max-w-2xl">
            Dark-first component foundation for Crucible. These primitives will power
            routing, authentication, problem browsing, the Monaco editor, and submission
            workflows starting in Milestone 2.
          </p>
        </div>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Buttons</CardTitle>
              <CardDescription>Primary, secondary, outline, ghost, danger, and loading states.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary">Submit Solution</Button>
                <Button variant="secondary">Save Draft</Button>
                <Button variant="outline">View Problem</Button>
                <Button variant="ghost">Cancel</Button>
                <Button variant="danger">Delete</Button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading>Judging</Button>
                <Button disabled>Disabled</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Difficulties &amp; Verdicts</CardTitle>
              <CardDescription>Semantic badge mapping for all 10 submission statuses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {DIFFICULTIES.map((difficulty) => (
                  <Badge key={difficulty} variant={DIFFICULTY_BADGE_VARIANT[difficulty]}>
                    {difficulty}
                  </Badge>
                ))}
                <Badge variant="accent">Draft</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {Object.entries(SUBMISSION_STATUS).map(([key, meta]) => (
                  <Badge key={key} variant={meta.variant} dot>
                    {meta.label}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Form Controls</CardTitle>
              <CardDescription>Accessible labels, hints, and validation error states.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Problem Title"
                placeholder="Two Sum"
                hint="Slug is generated automatically from the title."
                required
              />
              <Input
                label="Username"
                defaultValue="ab"
                error="Username must be between 3 and 15 characters."
              />
              <Select
                label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                options={LANGUAGES.map(({ value, label }) => ({ value, label }))}
              />
              <Textarea
                label="Test Case Input"
                mono
                rows={3}
                defaultValue={'2 7 11 15\n9'}
                hint="Passed to your program via standard input (stdin)."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feedback &amp; Overlays</CardTitle>
              <CardDescription>Modals, destructive confirmations, alerts, loaders, and empty states.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
                <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                  Open Confirm Dialog
                </Button>
                <Spinner size="md" label="Loading sample" />
              </div>

              {showError && (
                <ErrorAlert
                  title="Submission could not be queued"
                  message="The submission was saved as Pending, but the judge queue is temporarily unavailable."
                  onDismiss={() => setShowError(false)}
                />
              )}

              <EmptyState
                title="No problems found"
                description="Try clearing your search or selecting a different difficulty filter."
                action={
                  <Button variant="outline" size="sm" onClick={() => setShowError(true)}>
                    Reset Preview
                  </Button>
                }
              />
            </CardContent>
            <CardFooter className="justify-between block">
              <Pagination
                currentPage={page}
                totalPages={3}
                totalItems={24}
                itemLabel="submissions"
                onPageChange={setPage}
                className="border-t-0 pt-0"
              />
            </CardFooter>
          </Card>
        </section>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submission Details"
        description="Preview of the accessible modal primitive."
        footer={
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Close
          </Button>
        }
      >
        <pre className="rounded-md bg-surface-inset border border-border p-3 text-xs text-text overflow-x-auto">
{`#include <iostream>
int main() {
    std::cout << "Hello, Crucible!\\n";
    return 0;
}`}
        </pre>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Delete draft problem?"
        description="This will permanently remove the unpublished problem. Published problems cannot be deleted."
        confirmLabel="Delete Problem"
      />
    </div>
  )
}
