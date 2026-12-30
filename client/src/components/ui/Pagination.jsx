import Button from './Button'
import { cn } from '../../utils/cn'

export default function Pagination({
  currentPage,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  onPageChange,
  totalItems,
  itemLabel = 'items',
  className = '',
}) {
  if (!totalPages || totalPages <= 1) return null

  const canPrev = hasPreviousPage ?? currentPage > 1
  const canNext = hasNextPage ?? currentPage < totalPages

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border',
        className,
      )}
    >
      <p className="text-xs text-text-muted">
        Page <span className="font-medium text-text">{currentPage}</span> of{' '}
        <span className="font-medium text-text">{totalPages}</span>
        {typeof totalItems === 'number' && (
          <span>
            {' '}
            · {totalItems} {itemLabel}
          </span>
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!canPrev}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!canNext}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  )
}
