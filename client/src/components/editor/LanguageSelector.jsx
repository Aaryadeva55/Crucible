import { LANGUAGES } from '../../utils/constants'
import { cn } from '../../utils/cn'

export default function LanguageSelector({ value, onChange, disabled = false, className = '' }) {
  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <label htmlFor="editor-language-select" className="sr-only">
        Programming language
      </label>
      <select
        id="editor-language-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-8 pl-3 pr-8 rounded-md bg-surface-elevated border border-border hover:border-border-strong text-xs font-medium text-text appearance-none cursor-pointer transition-colors focus:border-accent/70 focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value} className="bg-surface text-text">
            {lang.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-subtle"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  )
}
