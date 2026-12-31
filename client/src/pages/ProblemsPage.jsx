import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { normalizeApiError, problemService } from '../services'
import { DIFFICULTIES } from '../utils/constants'
import { cn } from '../utils/cn'
import {
  Button,
  EmptyState,
  ErrorAlert,
  Input,
  Pagination,
  Select,
  Spinner,
} from '../components/ui'
import { ProblemTable } from '../components/problems'

const PAGE_SIZE = 15

export default function ProblemsPage() {
  const { isAuthenticated } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const query = searchParams.get('q') || ''
  const difficulty = searchParams.get('difficulty') || ''
  const tag = searchParams.get('tag') || ''
  const rawPage = Number(searchParams.get('page') || 1)
  const currentPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null || value === undefined || (key === 'page' && Number(value) === 1)) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      })
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const fetchProblems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await problemService.getProblems()
      setProblems(Array.isArray(data) ? data : [])
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to load problems.')
      setError(normalized.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProblems()
  }, [fetchProblems])

  const availableTags = useMemo(() => {
    const tagSet = new Set()
    problems.forEach((problem) => {
      problem.tags?.forEach((t) => {
        if (t && t.trim()) tagSet.add(t.trim())
      })
    })
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b))
  }, [problems])

  const filteredProblems = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const normalizedTag = tag.toLowerCase()

    return problems.filter((problem) => {
      if (difficulty && problem.difficulty !== difficulty) {
        return false
      }
      if (normalizedTag) {
        const hasTag = problem.tags?.some((t) => t.toLowerCase() === normalizedTag)
        if (!hasTag) return false
      }
      if (needle) {
        const matchesTitle = problem.title?.toLowerCase().includes(needle)
        const matchesSlug = problem.slug?.toLowerCase().includes(needle)
        const matchesTag = problem.tags?.some((t) => t.toLowerCase().includes(needle))
        if (!matchesTitle && !matchesSlug && !matchesTag) return false
      }
      return true
    })
  }, [problems, query, difficulty, tag])

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedProblems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredProblems.slice(start, start + PAGE_SIZE)
  }, [filteredProblems, safePage])

  const hasFilters = Boolean(query.trim() || difficulty || tag)

  const handleClearFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const handleTagToggle = (clickedTag) => {
    const nextTag = tag.toLowerCase() === clickedTag.toLowerCase() ? '' : clickedTag
    updateParams({ tag: nextTag, page: 1 })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            Problems
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {loading
              ? 'Loading published problems...'
              : `${problems.length} published ${problems.length === 1 ? 'problem' : 'problems'} available to solve.`}
          </p>
        </div>

        {isAuthenticated && (
          <Link to="/problems/new" className="shrink-0">
            <Button size="md">Create Problem</Button>
          </Link>
        )}
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-0">
          <Input
            type="search"
            aria-label="Search problems"
            placeholder="Search by title or tag..."
            value={query}
            onChange={(e) => updateParams({ q: e.target.value, page: 1 })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by difficulty"
            className="inline-flex rounded-md border border-border bg-surface-inset p-0.5"
          >
            <button
              type="button"
              onClick={() => updateParams({ difficulty: '', page: 1 })}
              aria-pressed={!difficulty}
              className={cn(
                'px-2.5 h-8 rounded-[5px] text-xs font-medium transition-colors cursor-pointer',
                !difficulty
                  ? 'bg-surface-elevated text-text'
                  : 'text-text-muted hover:text-text',
              )}
            >
              All
            </button>
            {DIFFICULTIES.map((level) => {
              const active = difficulty === level
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() =>
                    updateParams({ difficulty: active ? '' : level, page: 1 })
                  }
                  aria-pressed={active}
                  className={cn(
                    'px-2.5 h-8 rounded-[5px] text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-surface-elevated text-text'
                      : 'text-text-muted hover:text-text',
                  )}
                >
                  {level}
                </button>
              )
            })}
          </div>

          {availableTags.length > 0 && (
            <div className="w-44">
              <Select
                aria-label="Filter by tag"
                value={tag}
                onChange={(e) => updateParams({ tag: e.target.value, page: 1 })}
              >
                <option value="" className="bg-surface text-text">
                  All tags
                </option>
                {availableTags.map((t) => (
                  <option key={t} value={t} className="bg-surface text-text">
                    {t}
                  </option>
                ))}
              </Select>
            </div>
          )}

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-surface py-16 gap-3">
          <Spinner size="md" label="Loading problems" />
          <p className="text-sm text-text-muted">Loading problems...</p>
        </div>
      ) : error ? (
        <ErrorAlert
          title="Could not load problems"
          message={error}
          onRetry={fetchProblems}
        />
      ) : problems.length === 0 ? (
        <EmptyState
          title="No published problems yet"
          description="Problems will appear here once they have test cases and are published by an administrator."
          action={
            isAuthenticated ? (
              <Link to="/problems/new">
                <Button variant="secondary" size="sm">
                  Create the first problem
                </Button>
              </Link>
            ) : null
          }
        />
      ) : filteredProblems.length === 0 ? (
        <EmptyState
          title="No matching problems"
          description="Try adjusting your search query or clearing your active filters."
          action={
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {hasFilters && (
            <p className="text-xs text-text-subtle">
              Showing {filteredProblems.length} of {problems.length}{' '}
              {problems.length === 1 ? 'problem' : 'problems'}
            </p>
          )}

          <ProblemTable
            problems={paginatedProblems}
            activeTag={tag}
            onTagClick={handleTagToggle}
          />

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredProblems.length}
            itemLabel={filteredProblems.length === 1 ? 'problem' : 'problems'}
            onPageChange={(nextPage) => updateParams({ page: nextPage })}
          />
        </div>
      )}
    </div>
  )
}
