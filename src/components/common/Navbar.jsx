import { useState, useRef, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  Bell,
  LayoutDashboard,
  Search,
  PlusCircle,
  ClipboardList,
  Inbox,
  FileText,
  Link2,
  Package,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { timeAgo } from '../../utils/helpers'

function NotificationBell() {
  const { user } = useAuth()
  const { notifsFor, unreadCount, markAllRead } = useData()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const myNotifs = user ? notifsFor(user.id) : []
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
        className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(88vw,360px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => user && markAllRead(user.id)}
                className="text-xs font-medium text-primary-600 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {myNotifs.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">
                No notifications yet.
              </p>
            ) : (
              myNotifs.map((n) => (
                <div
                  key={n.id}
                  className={`flex gap-3 px-4 py-3 text-sm ${
                    n.read ? 'bg-white' : 'bg-primary-50/60'
                  } border-b border-slate-50`}
                >
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      n.type === 'found'
                        ? 'bg-emerald-500'
                        : n.type === 'claim'
                          ? 'bg-primary-500'
                          : 'bg-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.body}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  return (
    <div className="flex items-center gap-2">
      <div className="hidden items-center gap-2 lg:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
          {user?.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-700 xl:inline">
          {user?.name}
        </span>
      </div>
      <Link
        to="/"
        onClick={logout}
        title="Log out"
        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        <LogOut size={15} />
        <span className="hidden sm:inline">Log out</span>
      </Link>
    </div>
  )
}

const navItem = ({ isActive }) =>
  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-primary-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
  }`

const routes = {
  student: [
    { to: '/app/student/browse', label: 'Browse', icon: Search },
    { to: '/app/student/report', label: 'Report', icon: PlusCircle },
    { to: '/app/student/my-items', label: 'My Items', icon: ClipboardList },
  ],
  admin: [
    { to: '/app/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/app/admin/posts', label: 'Posts', icon: Inbox },
    { to: '/app/admin/requests', label: 'Requests', icon: FileText },
    { to: '/app/admin/release', label: 'Release Desk', icon: Package },
    { to: '/app/admin/match', label: 'Match', icon: Link2 },
    { to: '/app/admin/records', label: 'Records', icon: ShieldCheck },
  ],
}

export default function Navbar() {
  const { user } = useAuth()
  const links = user ? routes[user.role] || [] : []
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo-mark.png" alt="" className="h-9 w-9 object-contain" />
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Back<span className="text-primary-600">2You</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        {links.length > 0 && (
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navItem}>
                <Icon size={15} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user && <NotificationBell />}
          {user && <UserMenu />}
          {links.length > 0 && (
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && links.length > 0 && (
        <nav className="border-t border-slate-100 px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary-600 text-white shadow'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
