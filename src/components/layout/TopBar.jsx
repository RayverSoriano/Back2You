import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Building2, Menu } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { timeAgo } from '../../utils/helpers'

function NotificationBell() {
  const { user } = useAuth()
  const { notifsFor, unreadCount, markAllRead } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const mine = user ? notifsFor(user.id) : []
  const unread = user ? unreadCount(user.id) : 0

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-slate-50"
        aria-label="Notifications"
      >
        <Bell size={17} className="text-ink" />
        {unread > 0 && (
          <span className="absolute right-[6px] top-[6px] flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-danger-600 px-1 text-[9px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(88vw,360px)] overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-[13px] font-semibold text-ink">Notifications</p>
            {unread > 0 && user && (
              <button type="button" onClick={() => markAllRead(user.id)} className="text-[11px] font-semibold text-primary-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {mine.length === 0 ? (
              <p className="px-4 py-8 text-center text-[13px] text-muted">No notifications yet.</p>
            ) : (
              mine.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    if (n.itemId) navigate(user?.role === 'admin' ? '/app/admin/posts' : '/app/student/browse')
                  }}
                  className={`flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left ${n.read ? 'bg-white' : 'bg-primary-50/60'}`}
                >
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.type === 'found' ? 'bg-emerald-500' : n.type === 'claim' ? 'bg-primary-500' : 'bg-slate-400'}`} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-ink">{n.title}</p>
                    <p className="text-[11px] text-muted">{n.body}</p>
                    <p className="mt-0.5 text-[10px] text-muted">{timeAgo(n.createdAt)}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function TopBar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line text-ink transition hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-[12px]">
          <Building2 size={16} className="hidden shrink-0 text-primary-600 sm:block" />
          <span className="truncate font-bold text-ink">Northbridge University</span>
          <span className="hidden text-muted sm:inline">/</span>
          <span className="hidden text-muted sm:inline">Fall 2026</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="hidden items-center gap-[7px] rounded-full bg-ok-50 px-2.5 py-1.5 text-[11px] font-bold text-ok-600 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-ok-600" /> SYSTEM ONLINE
        </span>
        <NotificationBell />
      </div>
    </header>
  )
}
