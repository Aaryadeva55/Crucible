import { useId } from 'react'
import { cn } from '../../utils/cn'

export default function Input({
  label,
  hint,
  error,
  id,
  required = false,
  className = '',
  inputClassName = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const messageId = `${inputId}-message`
  const hasMessage = Boolean(error || hint)

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-text"
        >
          {label}
          {required && <span className="ml-1 text-rose-400" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        className={cn(
          'w-full h-9 px-3 rounded-md bg-surface-inset border text-sm text-text placeholder:text-text-subtle transition-colors duration-150',
          'hover:border-border-strong focus:border-accent/70 focus:outline-none focus:ring-2 focus:ring-accent/20',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error
            ? 'border-rose-500/60 focus:border-rose-400 focus:ring-rose-500/20'
            : 'border-border',
          inputClassName,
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
