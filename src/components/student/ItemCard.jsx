import { ArrowRight, Bookmark, Clock, MapPin } from 'lucide-react'
import { timeAgo } from '../../utils/helpers'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../common/ItemCard'

export default function StudentItemCard({ item, onSelect, saved = false, onToggleSave }) {
  const photo = photoForItem(item)
  const Icon = categoryIcon(item.category)
  const found = item.type === 'found'

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white soft-card transition duration-200 hover:-translate-y-0.5 hover:border-primary-200">
      <div className="relative h-[124px] w-full overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-100 sm:h-[132px]">
        <Icon className="absolute inset-0 m-auto h-9 w-9 text-primary-200" aria-hidden="true" />
        {photo && (
          <img
            src={photo}
            alt={item.name}
            loading="lazy"
            onError={hideOnError}
            className="relative h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        )}

        <span
          className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset ${
            found
              ? 'bg-emerald-50/95 text-emerald-700 ring-emerald-200'
              : 'bg-sky-50/95 text-sky-700 ring-sky-200'
          }`}
        >
          <span className={`h-1 w-1 rounded-full ${found ? 'bg-emerald-500' : 'bg-sky-500'}`} />
          {found ? 'Found' : 'Lost'}
        </span>

        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleSave(item)
            }}
            aria-label={saved ? 'Remove bookmark' : 'Bookmark item'}
            aria-pressed={saved}
            className={`absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-white/92 shadow-sm ring-1 ring-black/5 backdrop-blur transition hover:bg-white ${
              saved ? 'text-primary-600' : 'text-slate-500'
            }`}
          >
            <Bookmark size={12} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 truncate text-[13px] font-semibold leading-snug text-ink">
            {item.name}
          </h3>
          <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[9px] font-semibold text-primary-600">
            {item.category}
          </span>
        </div>

        <div className="space-y-0.5 text-[10.5px] text-muted">
          <p className="flex items-center gap-1.5">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{item.location || 'Campus'}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Clock size={11} className="shrink-0" />
            {timeAgo(item.createdAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelect?.(item)}
          className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-semibold text-ink transition group-hover:border-primary-300 group-hover:text-primary-600 hover:bg-primary-50"
        >
          View Details
          <ArrowRight size={12} />
        </button>
      </div>
    </article>
  )
}
