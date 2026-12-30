import { cn } from '../../utils/cn'
import Button from './Button'

export default function ErrorAlert({
  title = 'Something went wrong',
  message,
  onRetry,
  onDismiss,
  className = '',
}) {
  if (!message && !title) return null

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start justify-between gap-3 rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200',
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <svg
          className="h-4 w-4 shrink-0 text-rose-400 mt-0.5"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
        <div className="min-w-0">
          {title && <p className="font-medium text-rose-200">{title}</p>}
          {message && <p className="text-rose-200/80 text-xs mt-0.5 break-words">{message}</p>}
        </div>
      </div>
      {(onRetry || onDismiss) && (
        <div className="flex items-center gap-1.5 shrink-0">
          {onRetry && (
            <Button variant="danger" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss error"
              className="rounded-md p-1 text-rose-300/70 hover:text-rose-200 hover:bg-rose-500/15 transition-colors cursor-pointer"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
