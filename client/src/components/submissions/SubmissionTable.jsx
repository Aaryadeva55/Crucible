import { Link } from 'react-router-dom'
import { LANGUAGES } from '../../utils/constants'
import { formatDateTime, formatRuntime } from '../../utils/formatters'
import { Button, Card } from '../ui'
import VerdictBadge from './VerdictBadge'

function getLanguageLabel(language) {
  return LANGUAGES.find((l) => l.value === language)?.label || language || '—'
}

function getShortId(id = '') {
  return id.length > 8 ? `…${id.slice(-6)}` : id
}

export default function SubmissionTable({
  submissions,
  problemMap,
  onSelect,
}) {
  return (
    <>
      {/* Desktop table */}
      <Card className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-inset/70 text-[11px] font-medium uppercase tracking-wider text-text-subtle">
                <th scope="col" className="px-5 py-3">
                  Problem
                </th>
                <th scope="col" className="px-5 py-3 w-48">
                  Verdict
                </th>
                <th scope="col" className="px-5 py-3 w-28">
                  Language
                </th>
                <th scope="col" className="px-5 py-3 w-24">
                  Runtime
                </th>
                <th scope="col" className="px-5 py-3 w-44">
                  Submitted
                </th>
                <th scope="col" className="px-5 py-3 w-24 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {submissions.map((submission) => {
                const problem = problemMap.get(submission.problem)
                return (
                  <tr
                    key={submission.id}
                    className="hover:bg-surface-elevated/55 transition-colors duration-100"
                  >
                    <td className="px-5 py-3.5">
                      {problem ? (
                        <Link
                          to={`/problems/${encodeURIComponent(problem.slug)}`}
                          className="text-sm font-medium text-text hover:text-accent transition-colors"
                        >
                          {problem.title}
                        </Link>
                      ) : (
                        <span className="font-mono text-xs text-text-muted">
                          Problem {getShortId(submission.problem)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <VerdictBadge status={submission.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-text-muted">
                      {getLanguageLabel(submission.language)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-text-muted">
                      {formatRuntime(submission.runtime)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-text-muted whitespace-nowrap">
                      {formatDateTime(submission.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelect(submission)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {submissions.map((submission) => {
          const problem = problemMap.get(submission.problem)
          return (
            <Card key={submission.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {problem ? (
                    <Link
                      to={`/problems/${encodeURIComponent(problem.slug)}`}
                      className="text-sm font-medium text-text hover:text-accent transition-colors"
                    >
                      {problem.title}
                    </Link>
                  ) : (
                    <span className="font-mono text-xs text-text-muted">
                      Problem {getShortId(submission.problem)}
                    </span>
                  )}
                  <p className="mt-0.5 text-xs text-text-subtle">
                    {formatDateTime(submission.createdAt)}
                  </p>
                </div>
                <VerdictBadge status={submission.status} className="shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-xs text-text-muted">
                <div className="flex items-center gap-3">
                  <span>{getLanguageLabel(submission.language)}</span>
                  <span className="font-mono">
                    {formatRuntime(submission.runtime)}
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelect(submission)}
                >
                  Details
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}
