import { Link } from 'react-router-dom'
import { Card } from '../ui'
import DifficultyBadge from './DifficultyBadge'
import TagList from './TagList'

export default function ProblemTable({
  problems,
  activeTag = '',
  onTagClick,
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
                  Title
                </th>
                <th scope="col" className="px-5 py-3 w-32">
                  Difficulty
                </th>
                <th scope="col" className="px-5 py-3">
                  Tags
                </th>
                <th scope="col" className="px-5 py-3 w-40 text-right">
                  Author
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {problems.map((problem) => (
                <tr
                  key={problem.id}
                  className="hover:bg-surface-elevated/55 transition-colors duration-100"
                >
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/problems/${encodeURIComponent(problem.slug)}`}
                      className="text-sm font-medium text-text hover:text-accent transition-colors"
                    >
                      {problem.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </td>
                  <td className="px-5 py-3.5">
                    {problem.tags?.length > 0 ? (
                      <TagList
                        tags={problem.tags}
                        limit={3}
                        activeTag={activeTag}
                        onTagClick={onTagClick}
                      />
                    ) : (
                      <span className="text-xs text-text-subtle">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-text-muted">
                    {problem.createdBy?.username ? (
                      <Link
                        to={`/users/${encodeURIComponent(problem.createdBy.username)}`}
                        className="hover:text-text transition-colors"
                      >
                        {problem.createdBy.username}
                      </Link>
                    ) : (
                      <span className="text-text-subtle">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile card list */}
      <div className="space-y-3 md:hidden">
        {problems.map((problem) => (
          <Card key={problem.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/problems/${encodeURIComponent(problem.slug)}`}
                className="text-sm font-medium text-text hover:text-accent transition-colors leading-snug"
              >
                {problem.title}
              </Link>
              <DifficultyBadge difficulty={problem.difficulty} className="shrink-0" />
            </div>

            {problem.tags?.length > 0 && (
              <TagList
                tags={problem.tags}
                limit={4}
                activeTag={activeTag}
                onTagClick={onTagClick}
              />
            )}

            {problem.createdBy?.username && (
              <p className="text-xs text-text-subtle">
                By{' '}
                <Link
                  to={`/users/${encodeURIComponent(problem.createdBy.username)}`}
                  className="text-text-muted hover:text-text transition-colors"
                >
                  {problem.createdBy.username}
                </Link>
              </p>
            )}
          </Card>
        ))}
      </div>
    </>
  )
}
