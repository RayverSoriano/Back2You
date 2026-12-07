import { ChevronDown } from 'lucide-react'

/** Pill filter button used for categories and tabs. */
export function Chip({ active = false, onClick, icon: Icon, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition ${
        active
          ? 'border-primary-600 bg-primary-600 text-white shadow-sm shadow-primary-600/25'
          : 'border-line bg-white text-slate-500 hover:border-primary-200 hover:text-ink'
      } ${className}`}
    >
      {Icon && <Icon size={13} className={active ? 'text-white' : 'text-slate-400'} />}
      {children}
    </button>
  )
}

/** Native select dressed as a rounded pill. */
export function SelectPill({ icon: Icon, value, onChange, options, label }) {
  return (
    <label className="relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[11px] font-medium text-ink transition hover:border-primary-200">
      {Icon && <Icon size={13} className="text-primary-500" />}
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={onChange}
        aria-label={label}
        className="h-full cursor-pointer appearance-none bg-transparent pr-4 outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={13} className="pointer-events-none absolute right-2.5 text-slate-400" />
    </label>
  )
}
