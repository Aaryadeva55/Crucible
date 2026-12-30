import { cn } from '../../utils/cn'

const sizeMap = {
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

export default function Spinner({ size = 'md', label = 'Loading', className = '' }) {
  return (
    <span className="inline-flex items-center justify-center" role="status" aria-label={label}>
      <svg
        className={cn('animate-spin text-accent', sizeMap[size] || sizeMap.md, className)}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  )
}
