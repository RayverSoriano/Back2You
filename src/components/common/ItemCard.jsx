import {
  Armchair,
  BookOpen,
  Bot,
  Glasses,
  KeyRound,
  MapPin,
  Package,
  Shirt,
  Smartphone,
  Wallet,
} from 'lucide-react'
import { formatDate, timeAgo, photoForViewer } from '../../utils/helpers'
import StatusBadge from './StatusBadge'

export function categoryIcon(category) {
  const map = {
    Wallet: Wallet,
    Phone: Smartphone,
    Electronics: Bot,
    'ID / Keys': KeyRound,
    Clothing: Shirt,
    Books: BookOpen,
    Accessories: Glasses,
    'Bottle / Container': Package,
    Other: Armchair,
  }
  return map[category] || Package
}

export default function ItemCard({ item, onSelect, footer }) {
  const Icon = categoryIcon(item.category)
  const pill = item.type === 'lost'
    ? item.status === 'claimed'
      ? { label: 'CLAIMED', cls: 'bg-teal-500' }
      : { label: 'LOST', cls: 'bg-red-500' }
    : { label: 'FOUND', cls: 'bg-emerald-500' }
  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {photoForViewer(item, 'student') ? (
          <img
            src={photoForViewer(item, 'student')}
            alt={item.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-50 to-blue-100">
            <Icon className="h-12 w-12 text-primary-300" />
          </div>
        )}
        <span
          className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow ${pill.cls}`}
        >
          {pill.label}
        </span>
        <div className="absolute right-2 bottom-2">
          <StatusBadge status={item.status} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{item.name}</h4>
          <p className="text-xs text-slate-500">
            {item.category} Â· {timeAgo(item.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin size={13} /> {item.location}
          <span className="ml-auto text-slate-400">{formatDate(item.date)}</span>
        </div>
        {footer}
      </div>
    </button>
  )
}
