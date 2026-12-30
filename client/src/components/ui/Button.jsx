import { cn } from '../../utils/cn'
import Spinner from './Spinner'

const variantStyles = {
  primary:
    'bg-accent text-accent-ink hover:bg-accent-hover border border-accent font-medium shadow-xs',
  secondary:
    'bg-surface-elevated text-text hover:bg-[#222731] border border-border hover:border-border-strong font-medium',
  outline:
    'bg-transparent text-text hover:bg-surface-elevated border border-border-strong font-medium',
  ghost:
    'bg-transparent text-text-muted hover:text-text hover:bg-surface-elevated border border-transparent font-medium',
  danger:
    'bg-rose-500/12 text-rose-300 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-400/50 font-medium',
}

const sizeStyles = {
  sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
  md: 'h-9 px-4 text-sm rounded-md gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
}

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 cursor-pointer',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant] || variantStyles.primary,
        sizeStyles[size] || sizeStyles.md,
        className,
      )}
      {...props}
    >
      {loading && <Spinner size="sm" className="text-current" />}
      {children}
    </button>
  )
}
