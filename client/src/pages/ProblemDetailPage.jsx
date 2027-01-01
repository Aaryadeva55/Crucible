import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import useSubmissionPolling from '../hooks/useSubmissionPolling'
import { normalizeApiError, problemService } from '../services'
import { LANGUAGES, MAX_CODE_BYTES } from '../utils/constants'
import { formatBytes, getUtf8ByteLength } from '../utils/formatters'
import { cn } from '../utils/cn'
import {
  Badge,
  Button,
  ConfirmDialog,
  ErrorAlert,
  Spinner,
} from '../components/ui'
import { DifficultyBadge, TagList } from '../components/problems'
import {
  CodeEditor,
  LanguageSelector,
  STARTER_TEMPLATES,
  clearDraft,
  getSavedDraft,
  saveDraft,
} from '../components/editor'
import { SubmissionResultPanel } from '../components/submissions'

function loadInitialCode(slug, language) {
  const saved = getSavedDraft(slug, language)
  return saved !== null ? saved : STARTER_TEMPLATES[language] || ''
}

export default function ProblemDetailPage() {
  const { slug } = useParams()
  const location = useLocation()
  const { user, isAuthenticated, isAdmin } = useAuth()

  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState({ status: null, message: '' })

  const [language, setLanguage] = useState('cpp')
  const [code, setCode] = useState(() => loadInitialCode(slug, 'cpp'))
  const [resetOpen, setResetOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState('description')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [queuedWarning, setQueuedWarning] = useState(null)

  const {
    submission,
    isPolling,
    pollError,
    timedOut,
    startPolling,
    checkNow,
    reset: resetPolling,
  } = useSubmissionPolling()

  const fetchProblem = useCallback(async () => {
    setLoading(true)
    setError({ status: null, message: '' })
    try {
      const data = await problemService.getProblemBySlug(slug)
      setProblem(data)
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to load problem.')
      setError({ status: normalized.status, message: normalized.message })
      setProblem(null)
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    fetchProblem()
  }, [fetchProblem])

  // Clear previous submission result when switching problems
  useEffect(() => {
    resetPolling()
    setSubmitError('')
    setQueuedWarning(null)
  }, [slug, resetPolling])

  // Load saved draft or starter template when problem slug or language changes
  useEffect(() => {
    setCode(loadInitialCode(slug, language))
  }, [slug, language])

  const handleCodeChange = (nextValue) => {
    setCode(nextValue)
    saveDraft(slug, language, nextValue)
  }

  const handleResetConfirm = () => {
    clearDraft(slug, language)
    setCode(STARTER_TEMPLATES[language] || '')
    setResetOpen(false)
  }

  const activeLanguageMeta = useMemo(
    () => LANGUAGES.find((lang) => lang.value === language) || LANGUAGES[0],
    [language],
  )

  const codeBytes = useMemo(() => getUtf8ByteLength(code), [code])
  const isOverSizeLimit = codeBytes > MAX_CODE_BYTES
  const isEmptyCode = code.trim().length === 0
  const isBusy = submitting || isPolling

  const handleSubmit = async () => {
    if (!problem?.isPublished || !isAuthenticated || isOverSizeLimit || isEmptyCode || isBusy) {
      return
    }

    setSubmitError('')
    setQueuedWarning(null)
    resetPolling()
    setSubmitting(true)

    try {
      const createdSubmission = await problemService.submitSolution(slug, {
        language,
        code,
      })
      startPolling(createdSubmission)
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to submit solution.')
      if (normalized.status === 503 && normalized.data?.submissionId) {
        setQueuedWarning({
          message: normalized.message,
          submissionId: normalized.data.submissionId,
        })
      } else {
        setSubmitError(normalized.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleCheckStatus = (submissionId) => {
    setQueuedWarning(null)
    checkNow(submissionId)
  }

  const isCreator = Boolean(
    user &&
      problem?.createdBy &&
      (problem.createdBy.id === user.id || problem.createdBy === user.id),
  )

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-3 px-4">
        <Spinner size="md" label="Loading problem" />
        <p className="text-sm text-text-muted">Loading problem...</p>
      </div>
    )
  }

  if (error.message) {
    const isNotFound = error.status === 404
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6 text-center space-y-4">
        {isNotFound ? (
          <>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              404 Not Found
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-text">
              Problem not found
            </h1>
            <p className="text-sm text-text-muted">
              This problem doesn&apos;t exist, or it is an unpublished draft you don&apos;t
              have permission to view.
            </p>
          </>
        ) : (
          <ErrorAlert
            title="Could not load problem"
            message={error.message}
            onRetry={fetchProblem}
          />
        )}
        <div className="pt-2 flex items-center justify-center gap-2">
          <Link to="/problems">
            <Button variant="secondary" size="sm">
              Back to Problems
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col lg:h-[calc(100vh-3.5rem)] bg-canvas">
      {/* Mobile tab switcher */}
      <div className="flex lg:hidden border-b border-border bg-surface px-4 py-2 gap-2">
        <button
          type="button"
          onClick={() => setMobileTab('description')}
          aria-pressed={mobileTab === 'description'}
          className={cn(
            'flex-1 h-8 rounded-md text-xs font-medium transition-colors cursor-pointer',
            mobileTab === 'description'
              ? 'bg-surface-elevated text-text border border-border-strong'
              : 'text-text-muted hover:text-text',
          )}
        >
          Description
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('code')}
          aria-pressed={mobileTab === 'code'}
          className={cn(
            'flex-1 h-8 rounded-md text-xs font-medium transition-colors cursor-pointer',
            mobileTab === 'code'
              ? 'bg-surface-elevated text-text border border-border-strong'
              : 'text-text-muted hover:text-text',
          )}
        >
          Code Editor
        </button>
      </div>

      {/* Split workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left panel: problem statement */}
        <section
          aria-label="Problem description"
          className={cn(
            'lg:col-span-5 xl:col-span-5 min-h-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-border bg-surface/50 px-5 py-6 sm:px-6 space-y-6',
            mobileTab !== 'description' && 'hidden lg:block',
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/problems"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-text transition-colors"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Problems</span>
            </Link>

            {isCreator && !problem.isPublished && (
              <Link to={`/problems/${encodeURIComponent(problem.slug)}/edit`}>
                <Button variant="outline" size="sm">
                  Edit &amp; Test Cases
                </Button>
              </Link>
            )}
          </div>

          {!problem.isPublished && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-2">
              <span>
                <strong>Draft preview:</strong> This problem is unpublished and cannot
                accept submissions yet.
              </span>
              {isAdmin && !isCreator && <Badge variant="accent">Admin</Badge>}
            </div>
          )}

          {/* Header */}
          <div className="space-y-3">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-text">
              {problem.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={problem.difficulty} />
              {problem.isPublished ? (
                <Badge variant="default">Published</Badge>
              ) : (
                <Badge variant="accent">Draft</Badge>
              )}
              {problem.createdBy?.username && (
                <span className="text-xs text-text-subtle">
                  by{' '}
                  <Link
                    to={`/users/${encodeURIComponent(problem.createdBy.username)}`}
                    className="text-text-muted hover:text-text transition-colors"
                  >
                    {problem.createdBy.username}
                  </Link>
                </span>
              )}
            </div>
            {problem.tags?.length > 0 && <TagList tags={problem.tags} />}
          </div>

          {/* Statement */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
              Problem Statement
            </h2>
            <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">
              {problem.statement}
            </p>
          </div>

          {/* Examples */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
              Examples
            </h2>
            <div className="space-y-3">
              {problem.examples?.map((example, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-border bg-surface-inset p-4 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-text-muted">
                    Example {idx + 1}
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="text-text-subtle font-medium">Input: </span>
                      <pre className="mt-1 rounded bg-surface px-2.5 py-1.5 text-text overflow-x-auto border border-border">
                        {example.input}
                      </pre>
                    </div>
                    <div>
                      <span className="text-text-subtle font-medium">Output: </span>
                      <pre className="mt-1 rounded bg-surface px-2.5 py-1.5 text-text overflow-x-auto border border-border">
                        {example.output}
                      </pre>
                    </div>
                    {example.explanation && (
                      <p className="pt-1 text-text-muted leading-relaxed">
                        <span className="text-text-subtle font-medium">Explanation: </span>
                        {example.explanation}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Constraints */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
              Constraints
            </h2>
            <ul className="space-y-1.5 rounded-md border border-border bg-surface-inset px-4 py-3">
              {problem.constraints?.map((constraint, idx) => (
                <li
                  key={idx}
                  className="font-mono text-xs text-text-muted flex items-start gap-2"
                >
                  <span className="text-text-subtle select-none" aria-hidden="true">
                    •
                  </span>
                  <span className="break-words">{constraint}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Runtime notes */}
          <div className="rounded-md border border-border bg-surface px-4 py-3 text-xs text-text-muted space-y-1">
            <p className="font-medium text-text">Execution Notes</p>
            <p>
              Read input from <code className="text-text">stdin</code> and write output
              to <code className="text-text">stdout</code>. Output comparison ignores
              leading/trailing and repeated whitespace.
            </p>
            {language === 'java' && (
              <p className="text-amber-300/90">
                Java submissions are compiled as <code className="text-amber-200">Main.java</code> — keep the entry class named <code className="text-amber-200">Main</code>.
              </p>
            )}
          </div>
        </section>

        {/* Right panel: Monaco editor + submission controls */}
        <section
          aria-label="Code editor"
          className={cn(
            'lg:col-span-7 xl:col-span-7 flex flex-col min-h-[70vh] lg:min-h-0 bg-surface-inset',
            mobileTab !== 'code' && 'hidden lg:flex',
          )}
        >
          {/* Editor toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2">
            <div className="flex items-center gap-2.5">
              <LanguageSelector value={language} onChange={setLanguage} />
              <span
                className={cn(
                  'font-mono text-[11px]',
                  isOverSizeLimit ? 'text-rose-400 font-medium' : 'text-text-subtle',
                )}
                title="Maximum submission size is 100 KB"
              >
                {formatBytes(codeBytes)} / 100 KB
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setResetOpen(true)}
                disabled={isBusy}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isBusy}
                onClick={handleSubmit}
                disabled={
                  !isAuthenticated ||
                  !problem.isPublished ||
                  isOverSizeLimit ||
                  isEmptyCode ||
                  isBusy
                }
              >
                {submitting ? 'Submitting...' : isPolling ? 'Judging...' : 'Submit'}
              </Button>
            </div>
          </div>

          {/* Monaco container */}
          <div className="flex-1 min-h-[380px] relative">
            <CodeEditor
              language={activeLanguageMeta.monacoLanguage}
              value={code}
              onChange={handleCodeChange}
            />
          </div>

          {/* Result / status panel */}
          <div className="border-t border-border bg-surface px-4 py-3 space-y-2.5 max-h-[40vh] overflow-y-auto">
            {isOverSizeLimit && (
              <ErrorAlert
                title="Code exceeds 100 KB limit"
                message="Reduce the size of your solution before submitting."
              />
            )}

            <SubmissionResultPanel
              submission={submission}
              submitting={submitting}
              isPolling={isPolling}
              submitError={submitError}
              queuedWarning={queuedWarning}
              pollError={pollError}
              timedOut={timedOut}
              onCheckStatus={handleCheckStatus}
              onDismissError={() => setSubmitError('')}
            />

            {!problem.isPublished ? (
              <p className="text-xs text-amber-300/90">
                Submissions are disabled while this problem is a draft.
              </p>
            ) : !isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                <span>Sign in to submit solutions and view judge verdicts.</span>
                <Link to="/login" state={{ from: location }}>
                  <Button variant="secondary" size="sm">
                    Log in to submit
                  </Button>
                </Link>
              </div>
            ) : (
              !submission &&
              !submitting &&
              !submitError &&
              !queuedWarning && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-subtle">
                  <span>
                    Draft saved locally per language.
                    {isEmptyCode ? ' Code cannot be empty.' : ''}
                  </span>
                  <span>Ready to submit</span>
                </div>
              )
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetConfirm}
        title="Reset code to starter template?"
        description={`This will replace your current ${activeLanguageMeta.label} draft for "${problem.title}" with the default template.`}
        confirmLabel="Reset Code"
        variant="danger"
      />
    </div>
  )
}
