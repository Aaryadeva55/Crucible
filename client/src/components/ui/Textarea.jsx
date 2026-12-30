import { useId } from 'react'
import { cn } from '../../utils/cn'

export default function Textarea({
  label,
  hint,
  error,
  id,
  required = false,
  mono = false,
  rows = 4,
  className = '',
  textareaClassName = '',
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || generatedId
  const messageId = `${textareaId}-message`
  const hasMessage = Boolean(error || hint)

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-text"
        >
          {label}
          {required && <span className="ml-1 text-rose-400" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        className={cn(
          'w-full px-3 py-2 rounded-md bg-surface-inset border text-sm text-text placeholder:text-text-subtle transition-colors duration-150 resize-y',
          'hover:border-border-strong focus:border-accent/70 focus:outline-none focus:ring-2 focus:ring-accent/20',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          mono && 'font-mono text-xs leading-relaxed',
          error
            ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
            : 'border-border',
          textareaClassName,
        )}
        {...props}
      />
      {error ? (
        <p id={messageId} role="alert" className="text-xs text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
