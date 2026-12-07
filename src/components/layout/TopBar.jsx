import { Link } from 'react-router-dom'
import { Bell, GraduationCap, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'

export default function TopBar({ onMenuClick }) {
  const { user } = useAuth()
  const { unreadCount, campus } = useData()
  const unread = user ? unreadCount(user.id) : 0
  const isStudent = user?.role === 'student'
  const campusName = campus?.name || 'Northbridge University'
  const campusTerm = campus?.term || ''

  const campusLabel = (
    <>
      <span className="truncate font-bold tracking-[-0.01em] text-ink">{campusName}</span>
      {campusTerm && (
        <>
          <span className="hidden h-4 w-px shrink-0 bg-line sm:block" />
          <span className="hidden shrink-0 font-medium text-muted sm:block">{campusTerm}</span>
        </>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line text-ink transition hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-700">
          <GraduationCap size={18} />
        </span>

        {isStudent ? (
          <div className="flex min-w-0 items-center gap-2.5 text-[12.5px]">{campusLabel}</div>
        ) : (
          <Link
            to="/app/admin/settings?tab=preferences"
            title="Change campus details and banner photo"
            className="flex min-w-0 items-center gap-2.5 rounded-lg text-[12.5px] transition hover:opacity-80"
          >
            {campusLabel}
          </Link>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <span className="hidden items-center gap-[7px] rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10.5px] font-semibold text-emerald-600 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> System Online
        </span>

        <Link
          to={isStudent ? '/app/student/notifications' : '/app/admin/claims'}
          aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
          className="relative grid h-9 w-9 place-items-center rounded-xl border border-line bg-white text-ink transition hover:bg-slate-50"
        >
          <Bell size={17} />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
              {unread}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
