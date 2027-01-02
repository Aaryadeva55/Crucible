import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { normalizeApiError, problemService, submissionService } from '../services'
import {
  Button,
  EmptyState,
  ErrorAlert,
  Pagination,
  Select,
  Spinner,
} from '../components/ui'
import {
  SubmissionDetailModal,
  SubmissionTable,
} from '../components/submissions'

const ALLOWED_LIMITS = [10, 20, 50]

export default function SubmissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = Number(searchParams.get('page') || 1)
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

  const rawLimit = Number(searchParams.get('limit') || 10)
  const limit = ALLOWED_LIMITS.includes(rawLimit) ? rawLimit : 10

  const sort = searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest'
  const problemFilter = searchParams.get('problem') || ''

  const [submissions, setSubmissions] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalSubmissions: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  })
  const [problemsList, setProblemsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState(null)

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === '' ||
          value === null ||
          value === undefined ||
          (key === 'page' && Number(value) === 1) ||
          (key === 'limit' && Number(value) === 10) ||
          (key === 'sort' && value === 'newest')
        ) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      })
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  // Load published + user's own problems to resolve unpopulated submission.problem IDs
  useEffect(() => {
    let active = true
    const loadProblems = async () => {
      const [publishedRes, mineRes] = await Promise.allSettled([
        problemService.getProblems(),
        problemService.getMyProblems(),
      ])
      if (!active) return

      const byId = new Map()
      if (publishedRes.status === 'fulfilled' && Array.isArray(publishedRes.value)) {
        publishedRes.value.forEach((p) => byId.set(p.id, p))
      }
      if (mineRes.status === 'fulfilled' && Array.isArray(mineRes.value)) {
        mineRes.value.forEach((p) => byId.set(p.id, p))
      }
      setProblemsList(
        Array.from(byId.values()).sort((a, b) => a.title.localeCompare(b.title)),
      )
    }

    loadProblems()
    return () => {
      active = false
    }
  }, [])

  const problemMap = useMemo(() => {
    const map = new Map()
    problemsList.forEach((p) => map.set(p.id, p))
    return map
  }, [problemsList])

  const fetchSubmissions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await submissionService.getSubmissions({
        page,
        limit,
        sort: sort === 'oldest' ? 'oldest' : undefined,
        problem: problemFilter || undefined,
      })
      setSubmissions(Array.isArray(data?.submissions) ? data.submissions : [])
      setPagination(
        data?.pagination || {
          currentPage: page,
          totalPages: 0,
          totalSubmissions: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      )
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to load submissions.')
      setError(normalized.message)
    } finally {
      setLoading(false)
    }
  }, [page, limit, sort, problemFilter])

  useEffect(() => {
    fetchSubmissions()
  }, [fetchSubmissions])

  const handleSubmissionUpdated = useCallback((fresh) => {
    setSubmissions((prev) =>
      prev.map((item) => (item.id === fresh.id ? fresh : item)),
    )
  }, [])

  const hasFilters = Boolean(problemFilter || sort !== 'newest' || limit !== 10)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            Submissions
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {loading
              ? 'Loading your submission history...'
              : `${pagination.totalSubmissions} ${
                  pagination.totalSubmissions === 1 ? 'submission' : 'submissions'
                } recorded.`}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={fetchSubmissions}
          disabled={loading}
        >
          Refresh
        </Button>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-wrap items-end gap-3">
        {problemsList.length > 0 && (
          <div className="w-full sm:w-64">
            <Select
              label="Problem"
              value={problemFilter}
              onChange={(e) => updateParams({ problem: e.target.value, page: 1 })}
            >
              <option value="" className="bg-surface text-text">
                All problems
              </option>
              {problemsList.map((p) => (
                <option key={p.id} value={p.id} className="bg-surface text-text">
                  {p.title}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="w-40">
          <Select
            label="Sort"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
            options={[
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
            ]}
          />
        </div>

        <div className="w-32">
          <Select
            label="Per page"
            value={String(limit)}
            onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })}
            options={ALLOWED_LIMITS.map((n) => ({ value: String(n), label: `${n} rows` }))}
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() => setSearchParams({}, { replace: true })}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface py-16 gap-3">
          <Spinner size="md" label="Loading submissions" />
          <p className="text-sm text-text-muted">Loading submissions...</p>
        </div>
      ) : error ? (
        <ErrorAlert
          title="Could not load submissions"
          message={error}
          onRetry={fetchSubmissions}
        />
      ) : submissions.length === 0 ? (
        <EmptyState
          title={problemFilter ? 'No submissions for this problem' : 'No submissions yet'}
          description={
            problemFilter
              ? 'Try clearing the problem filter or submit a solution.'
              : 'Solve a published problem to see your judging history here.'
          }
          action={
            problemFilter ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => updateParams({ problem: '', page: 1 })}
              >
                Show all submissions
              </Button>
            ) : (
              <Link to="/problems">
                <Button variant="primary" size="sm">
                  Browse Problems
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <SubmissionTable
            submissions={submissions}
            problemMap={problemMap}
            onSelect={setSelectedSubmission}
          />

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            hasNextPage={pagination.hasNextPage}
            hasPreviousPage={pagination.hasPreviousPage}
            totalItems={pagination.totalSubmissions}
            itemLabel={pagination.totalSubmissions === 1 ? 'submission' : 'submissions'}
            onPageChange={(nextPage) => updateParams({ page: nextPage })}
          />
        </div>
      )}

      <SubmissionDetailModal
        submissionId={selectedSubmission?.id || null}
        initialSubmission={selectedSubmission}
        problem={
          selectedSubmission ? problemMap.get(selectedSubmission.problem) : null
        }
        onClose={() => setSelectedSubmission(null)}
        onUpdated={handleSubmissionUpdated}
      />
    </div>
  )
}
