import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError, submissionService } from '../../services'
import { LANGUAGES, SUBMISSION_STATUS } from '../../utils/constants'
import { formatDateTime, formatRuntime } from '../../utils/formatters'
import { Button, ErrorAlert, Modal, Spinner } from '../ui'
import VerdictBadge from './VerdictBadge'

function getLanguageLabel(language) {
  return LANGUAGES.find((l) => l.value === language)?.label || language || '—'
}

export default function SubmissionDetailModal({
  submissionId,
  initialSubmission,
  problem,
  onClose,
  onUpdated,
}) {
  const [submission, setSubmission] = useState(initialSubmission || null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const fetchDetail = useCallback(
    async (showLoading = true) => {
      if (!submissionId) return
      if (showLoading) setLoading(true)
      setError('')
      try {
        const fresh = await submissionService.getSubmissionById(submissionId)
        setSubmission(fresh)
        onUpdated?.(fresh)
      } catch (err) {
        const normalized = normalizeApiError(err, 'Could not load submission details.')
        setError(normalized.message)
      } finally {
        setLoading(false)
      }
    },
    [submissionId, onUpdated],
  )

  useEffect(() => {
    setSubmission(initialSubmission || null)
    setCopied(false)
    setError('')
    if (submissionId) {
      fetchDetail(!initialSubmission)
    }
  }, [submissionId, initialSubmission, fetchDetail])

  const handleCopyCode = async () => {
    if (!submission?.code) return
    try {
      await navigator.clipboard.writeText(submission.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable in insecure contexts
    }
  }

  const isTerminal = submission
    ? Boolean(SUBMISSION_STATUS[submission.status]?.isTerminal)
    : true
  const showOutputs =
    submission?.status === 'Wrong Answer' &&
    (submission.actualOutput !== null || submission.expectedOutput !== null)

  return (
    <Modal
      open={Boolean(submissionId)}
      onClose={onClose}
      size="lg"
      title={problem ? problem.title : 'Submission Details'}
      description={
        submission?.id ? `Submission ID: ${submission.id}` : undefined
      }
      footer={
        <>
          {problem && (
            <Link to={`/problems/${encodeURIComponent(problem.slug)}`} onClick={onClose}>
              <Button variant="outline" size="sm">
                Open Problem
              </Button>
            </Link>
          )}
          {!isTerminal && (
            <Button
              variant="secondary"
              size="sm"
              loading={loading}
              onClick={() => fetchDetail(true)}
            >
              Refresh Status
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      {loading && !submission ? (
        <div className="flex items-center justify-center py-12 gap-2.5 text-sm text-text-muted">
          <Spinner size="md" label="Loading submission" />
          <span>Loading submission...</span>
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <ErrorAlert
              title="Could not refresh submission"
              message={error}
              onRetry={() => fetchDetail(true)}
            />
          )}

          {submission && (
            <>
              {/* Summary grid */}
              <div className="grid grid-cols-2 md:grid-cols-[minmax(0,1.85fr)_minmax(0,0.95fr)_minmax(0,0.85fr)_minmax(0,1.15fr)] gap-3">
                <div className="col-span-2 md:col-span-1 min-w-0 rounded-md border border-border bg-surface-inset px-3 py-2.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-text-subtle">
                    Verdict
                  </p>
                  <VerdictBadge status={submission.status} className="whitespace-normal" />
                </div>

                <div className="min-w-0 rounded-md border border-border bg-surface-inset px-3 py-2.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-text-subtle">
                    Language
                  </p>
                  <p className="text-sm font-medium text-text">
                    {getLanguageLabel(submission.language)}
                  </p>
                </div>

                <div className="min-w-0 rounded-md border border-border bg-surface-inset px-3 py-2.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-text-subtle">
                    Runtime
                  </p>
                  <p className="font-mono text-sm text-text">
                    {formatRuntime(submission.runtime)}
                  </p>
                </div>

                <div className="col-span-2 md:col-span-1 min-w-0 rounded-md border border-border bg-surface-inset px-3 py-2.5 space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-text-subtle">
                    Submitted
                  </p>
                  <p className="text-xs text-text leading-snug">
                    {formatDateTime(submission.createdAt)}
                  </p>
                </div>
              </div>

              {submission.failedTestCase !== null &&
                submission.failedTestCase !== undefined && (
                  <p className="text-xs text-text-muted">
                    Failed on test case{' '}
                    <span className="font-mono font-medium text-text">
                      #{submission.failedTestCase}
                    </span>
                    .
                  </p>
                )}

              {(submission.status === 'Compilation Error' ||
                submission.status === 'Runtime Error') && (
                <p className="text-xs text-text-muted rounded-md border border-border bg-surface-inset px-3 py-2">
                  Detailed compiler/runtime stderr output is not currently stored by
                  the backend.
                </p>
              )}

              {showOutputs && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-text-subtle">
                      Actual Output
                    </p>
                    <pre className="rounded-md border border-border bg-surface-inset px-3 py-2 font-mono text-xs text-rose-200 overflow-x-auto max-h-36">
                      {submission.actualOutput ?? '—'}
                    </pre>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-text-subtle">
                      Expected Output
                    </p>
                    <pre className="rounded-md border border-border bg-surface-inset px-3 py-2 font-mono text-xs text-emerald-200 overflow-x-auto max-h-36">
                      {submission.expectedOutput ?? '—'}
                    </pre>
                  </div>
                </div>
              )}

              {/* Submitted code */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-subtle">
                    Submitted Code
                  </h3>
                  <Button variant="ghost" size="sm" onClick={handleCopyCode}>
                    {copied ? 'Copied' : 'Copy Code'}
                  </Button>
                </div>
                <pre className="rounded-md border border-border bg-surface-inset p-4 font-mono text-xs leading-relaxed text-text overflow-x-auto max-h-80">
                  {submission.code}
                </pre>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  )
}
