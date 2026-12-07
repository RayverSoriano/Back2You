import { ChevronDown, Search } from 'lucide-react'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../common/ItemCard'

export const STATUS_TONE = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  available: 'bg-primary-50 text-primary-700 ring-primary-200',
  matched: 'bg-violet-50 text-violet-700 ring-violet-200',
  'claim-submitted': 'bg-amber-50 text-amber-700 ring-amber-200',
  'claim-approved': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  claimed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  returned: 'bg-primary-50 text-primary-700 ring-primary-200',
  rejected: 'bg-red-50 text-red-600 ring-red-200',
  unclaimed: 'bg-slate-100 text-slate-500 ring-slate-200',
  archived: 'bg-slate-100 text-slate-500 ring-slate-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-slate-100 text-slate-500 ring-slate-200',
  'needs-evidence': 'bg-violet-50 text-violet-700 ring-violet-200',
  open: 'bg-amber-50 text-amber-700 ring-amber-200',
  'in-progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  admin: 'bg-violet-50 text-violet-700 ring-violet-200',
  student: 'bg-primary-50 text-primary-700 ring-primary-200',
}

const STATUS_LABEL = {
  pending: 'Pending',
  approved: 'Approved',
  available: 'Available',
  matched: 'Matched',
  'claim-submitted': 'Claim in review',
  'claim-approved': 'Claim approved',
  claimed: 'Claimed',
  returned: 'Returned',
  rejected: 'Rejected',
  unclaimed: 'Unclaimed',
  archived: 'Archived',
  active: 'Active',
  inactive: 'Inactive',
  'needs-evidence': 'Needs evidence',
  open: 'Open',
  'in-progress': 'In progress',
  resolved: 'Resolved',
  admin: 'Admin',
  student: 'Student',
  lost: 'Lost',
  found: 'Found',
}

export function StatusPill({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
        STATUS_TONE[status] || STATUS_TONE.unclaimed
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status] || status}
    </span>
  )
}

export function TypePill({ type }) {
  const found = type === 'found'
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
        found
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
          : 'bg-sky-50 text-sky-700 ring-sky-200'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${found ? 'bg-emerald-500' : 'bg-sky-500'}`} />
      {found ? 'Found' : 'Lost'}
    </span>
  )
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-[12px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

export function Button({ variant = 'primary', icon: Icon, children, className = '', ...props }) {
  const styles = {
    primary:
      'bg-primary-600 text-white shadow-sm shadow-primary-600/25 hover:bg-primary-700',
    secondary: 'border border-line bg-white text-ink hover:bg-slate-50',
    danger: 'bg-danger-600 text-white hover:bg-red-700',
    soft: 'bg-primary-50 text-primary-700 hover:bg-primary-100',
  }
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  )
}

export function SearchField({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <label
      className={`flex h-[42px] min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 transition focus-within:border-primary-300 ${className}`}
    >
      <Search size={15} className="shrink-0 text-slate-400" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-[12px] text-ink outline-none placeholder:text-slate-400"
      />
    </label>
  )
}

export function SelectField({ value, onChange, options, label, className = '' }) {
  return (
    <label
      className={`relative inline-flex h-[42px] shrink-0 items-center rounded-xl border border-line bg-white pl-3 pr-8 text-[11.5px] font-medium text-ink ${className}`}
    >
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={onChange}
        aria-label={label}
        className="cursor-pointer appearance-none bg-transparent outline-none"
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

export function AdminThumb({ item, className = 'h-10 w-10 rounded-lg' }) {
  const photo = photoForItem(item)
  const Icon = categoryIcon(item?.category)
  return (
    <span className={`relative shrink-0 overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100 ${className}`}>
      <Icon className="absolute inset-0 m-auto h-1/3 w-1/3 text-primary-300" />
      {photo && (
        <img src={photo} alt="" onError={hideOnError} className="relative h-full w-full object-cover" />
      )}
    </span>
  )
}

export function StatCard({ icon: Icon, label, value, delta, deltaTone = 'emerald', tone = 'bg-primary-50 text-primary-600' }) {
  const deltaCls = deltaTone === 'red' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
  return (
    <div className="rounded-2xl border border-line bg-white p-4 soft-card">
      <div className="flex items-center justify-between gap-2">
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}>
          <Icon size={17} />
        </span>
        {delta && (
          <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${deltaCls}`}>{delta}</span>
        )}
      </div>
      <p className="mt-3 text-[23px] font-bold leading-none tracking-[-0.02em] text-ink">{value}</p>
      <p className="mt-1.5 text-[10.5px] font-medium text-muted">{label}</p>
    </div>
  )
}

export function Card({ children, className = '', padded = true }) {
  return (
    <div className={`rounded-2xl border border-line bg-white ${padded ? 'p-4 sm:p-5' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function TableShell({ children, className = '' }) {
  return (
    <div className={`overflow-x-auto rounded-2xl border border-line bg-white soft-card ${className}`}>
      {children}
    </div>
  )
}

export const th = 'whitespace-nowrap px-4 py-3 text-left text-[9.5px] font-bold uppercase tracking-[0.08em] text-muted'
export const td = 'px-4 py-3 align-middle text-[11.5px] text-muted'
