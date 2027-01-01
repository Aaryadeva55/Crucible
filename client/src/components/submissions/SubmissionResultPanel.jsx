import { Link } from 'react-router-dom'
import { SUBMISSION_STATUS } from '../../utils/constants'
import { formatRuntime } from '../../utils/formatters'
import { cn } from '../../utils/cn'
import { Button, ErrorAlert, Spinner } from '../ui'
import VerdictBadge from './VerdictBadge'

const VERDICT_PANEL_STYLES = {
  Accepted: 'border-emerald-500/30 bg-emerald-500/8',
  'Wrong Answer': 'border-rose-500/30 bg-rose-500/8',
  'Runtime Error': 'border-orange-500/30 bg-orange-500/8',
  'Compilation Error': 'border-amber-500/30 bg-amber-500/8',
  'Time Limit Exceeded': 'border-amber-500/30 bg-amber-500/8',
  'Memory Limit Exceeded': 'border-violet-500/30 bg-violet-500/8',
  'Output Limit Exceeded': 'border-orange-500/30 bg-orange-500/8',
  'Internal Error': 'border-border-strong bg-surface-elevated',
}

const VERDICT_EXPLANATIONS = {
  Accepted: 'Your solution passed all test cases.',
  'Wrong Answer': 'Your output did not match the expected output on a test case.',
  'Runtime Error':
    'Your program exited with an error during execution. Detailed stderr logs are not currently returned by the server.',
  'Compilation Error':
    'Your code failed to compile. Detailed compiler output is not currently returned by the server.',
  'Time Limit Exceeded': 'Your solution exceeded the execution time limit.',
  'Memory Limit Exceeded': 'Your solution exceeded the container memory limit.',
  'Output Limit Exceeded': 'Your solution produced more output than allowed.',
  'Internal Error': 'An unexpected error occurred in the judge environment.',
}

export default function SubmissionResultPanel({
  submission,
  submitting,
  isPolling,
  submitError,
  queuedWarning,
  pollError,
  timedOut,
  onCheckStatus,
  onDismissError,
}) {
  if (submitError) {
    return (
      <ErrorAlert
        title="Submission failed"
        message={submitError}
        onDismiss={onDismissError}
      />
    )
  }

  if (queuedWarning) {
    return (
      <div
        role="alert"
        className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-2"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="font-medium text-amber-200">
              Submission saved, pending queue
            </p>
            <p className="text-amber-200/80">{queuedWarning.message}</p>
            {queuedWarning.submissionId && (
              <p className="font-mono text-[11px] text-amber-200/70">
                ID: {queuedWarning.submissionId}
              </p>
            )}
          </div>
          {queuedWarning.submissionId && onCheckStatus && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onCheckStatus(queuedWarning.submissionId)}
            >
              Check status
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (submitting && !submission) {
    return (
      <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface-inset px-3.5 py-3 text-xs text-text-muted">
        <Spinner size="sm" label="Submitting solution" />
        <span>Submitting solution to judge queue...</span>
      </div>
    )
  }

  if (!submission) {
    return null
  }

  const meta = SUBMISSION_STATUS[submission.status]
  const isTerminal = Boolean(meta?.isTerminal)
  const panelStyle =
    VERDICT_PANEL_STYLES[submission.status] || 'border-border bg-surface-inset'
  const showOutputs =
    submission.status === 'Wrong Answer' &&
    (submission.actualOutput !== null || submission.expectedOutput !== null)

  return (
    <div className={cn('rounded-md border p-3.5 space-y-3', panelStyle)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <VerdictBadge status={submission.status} showSpinner={isPolling} />
          {submission.runtime !== null && submission.runtime !== undefined && (
            <span className="font-mono text-xs text-text-muted">
              {formatRuntime(submission.runtime)}
            </span>
          )}
          {submission.failedTestCase !== null &&
            submission.failedTestCase !== undefined && (
              <span className="text-xs text-text-muted">
                Test case #{submission.failedTestCase}
              </span>
            )}
        </div>

        <div className="flex items-center gap-2">
          {(timedOut || pollError) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onCheckStatus?.(submission.id)}
            >
              Check status
            </Button>
          )}
          <Link
            to="/submissions"
            className="text-[11px] font-medium text-text-muted hover:text-text transition-colors"
          >
            History &rarr;
          </Link>
        </div>
      </div>

      {!isTerminal && !timedOut && !pollError && (
        <p className="text-xs text-text-muted">
          {submission.status === 'Running'
            ? 'Executing your code against test cases...'
            : 'Waiting in queue for an available judge worker...'}
        </p>
      )}

      {isTerminal && VERDICT_EXPLANATIONS[submission.status] && (
        <p className="text-xs text-text-muted leading-relaxed">
          {VERDICT_EXPLANATIONS[submission.status]}
        </p>
      )}

      {timedOut && !isTerminal && (
        <p className="text-xs text-amber-200/90 leading-relaxed">
          This submission is still {submission.status.toLowerCase()}. Judging may be
          delayed or the worker may be unavailable. You can check its status again
          without re-submitting.
        </p>
      )}

      {pollError && (
        <p className="text-xs text-rose-300 leading-relaxed">
          Could not refresh status: {pollError}
        </p>
      )}

      {showOutputs && (
        <div className="grid gap-2.5 sm:grid-cols-2 pt-1">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-medium text-text-subtle">
              Actual Output
            </p>
            <pre className="rounded border border-border bg-surface-inset px-2.5 py-2 font-mono text-xs text-rose-200 overflow-x-auto max-h-28">
              {submission.actualOutput ?? '—'}
            </pre>
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-medium text-text-subtle">
              Expected Output
            </p>
            <pre className="rounded border border-border bg-surface-inset px-2.5 py-2 font-mono text-xs text-emerald-200 overflow-x-auto max-h-28">
              {submission.expectedOutput ?? '—'}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
