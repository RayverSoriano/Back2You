import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LogOut, ShieldCheck, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import ProfileModal from '../student/ProfileModal'

function initialsOf(name) {
  return (name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function Sidebar({ brand = 'Student Portal', links, user, onLogout, open = false, onClose, variant = 'light' }) {
  const { user: sessionUser } = useAuth()
  const { unreadCount, problemReports } = useData()
  const unread = sessionUser ? unreadCount(sessionUser.id) : 0
  const supportOpen = problemReports.filter((r) => r.status === 'open').length
  const badgeCount = (key) => (key === 'notifications' ? unread : key === 'support' ? supportOpen : 0)
  const dark = variant === 'dark'
  const plain = variant === 'plain'
  const isStudent = sessionUser?.role === 'student'
  const [profileOpen, setProfileOpen] = useState(false)

  const aside = dark
    ? 'bg-navy-900 text-white border-white/5'
    : 'bg-white text-ink border-line'
  const brandName = dark ? 'text-white' : 'text-navy-900'
  const brandSub = dark ? 'text-slate-400' : 'text-muted'

  return (
    <>
      <aside
        style={{ '--sidebar-x': open ? '0%' : '-100%' }}
        className={`sidebar-panel fixed inset-y-0 left-0 z-50 flex w-[236px] shrink-0 flex-col overflow-y-auto border-r lg:sticky lg:top-0 lg:bottom-auto lg:z-auto lg:h-svh ${aside}`}
      >
      <div className="flex items-center gap-2.5 px-4 pb-5 pt-5">
        <span className={`grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl ${dark ? 'bg-white' : ''}`}>
          <img src="/logo-mark.png" alt="" className="h-10 w-10 object-contain" />
        </span>
        <div className="min-w-0">
          <div className={`text-[16px] font-bold leading-tight tracking-[-0.01em] ${brandName}`}>Back2You</div>
          <div className={`truncate text-[9.5px] font-medium ${brandSub}`}>{brand}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`ml-auto rounded-lg p-1.5 transition lg:hidden ${
            dark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-ink'
          }`}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-col gap-0.5 px-2.5">
        {links.map(({ to, label, icon: Icon, header, badge, end }) =>
          header ? (
            <Link
              key={`${to}-${label}`}
              to={to}
              onClick={onClose}
              className={`relative mb-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold ${
                dark ? 'bg-white/10 text-white' : 'bg-primary-50 text-primary-700'
              }`}
            >
              {dark && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-blue-500" />}
              <Icon size={15} className={dark ? 'text-blue-400' : 'text-primary-600'} />
              {label}
            </Link>
          ) : (
            <NavLink
              key={`${to}-${label}`}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12.5px] transition ${
                  isActive
                    ? dark
                      ? 'bg-white/10 font-semibold text-white'
                      : 'bg-primary-50 font-semibold text-primary-700'
                    : dark
                      ? 'font-medium text-slate-300 hover:bg-white/5 hover:text-white'
                      : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {dark && isActive && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-amber-500" />
                  )}
                  <Icon
                    size={16}
                    strokeWidth={2}
                    className={
                      isActive
                        ? dark
                          ? 'text-amber-400'
                          : 'text-primary-600'
                        : dark
                          ? 'text-slate-400'
                          : 'text-slate-400 group-hover:text-slate-500'
                    }
                  />
                  <span
                    className={
                      badgeCount(badge) > 0 && !isActive
                        ? badge === 'notifications'
                          ? 'text-red-500'
                          : 'text-amber-600'
                        : ''
                    }
                  >
                    {label}
                  </span>
                  {badgeCount(badge) > 0 && (
                    <span
                      className={`ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[9.5px] font-bold text-white ${
                        badge === 'notifications' ? 'bg-red-500' : 'bg-amber-500'
                      }`}
                    >
                      {badgeCount(badge)}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ),
        )}
      </nav>

      {dark ? (
        <div className="mx-3 mt-6 rounded-xl bg-white/5 p-4">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-white">
            <span className="text-amber-400">?</span> Need help?
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Visit Campus Safety in Student Union 112 or call ext. 4420.
          </p>
        </div>
      ) : plain ? null : (
        <div className="mx-3 mt-6 rounded-[18px] border border-primary-100/70 bg-gradient-to-b from-primary-50 via-primary-50/70 to-indigo-50 px-4 py-5 text-center">
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-primary-600 shadow-sm">
            <ShieldCheck size={18} />
          </span>
          <p className="mt-2.5 text-[12px] font-bold leading-snug text-navy-900">
            Your privacy
            <br />
            matters
          </p>
          <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
            Your personal details are always protected.
          </p>
          <Link
            to="/app/student/help"
            className="mt-2.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary-600 hover:underline"
          >
            Learn more <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      <div className={`mt-auto flex items-center gap-1.5 border-t px-3 py-3 ${dark ? 'border-white/10' : 'border-line'}`}>
        {isStudent ? (
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Edit profile"
            title="Edit profile"
            className={`group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1 py-1 text-left transition ${
              dark ? 'hover:bg-white/5' : 'hover:bg-slate-50'
            }`}
          >
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                dark ? 'bg-primary-600 text-white' : 'bg-navy-800 text-white'
              }`}
            >
              {user?.initials || initialsOf(user?.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[11.5px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
                {user?.name}
              </span>
              <span className={`block truncate text-[9.5px] ${dark ? 'text-slate-400' : 'text-muted'}`}>
                {user?.subtitle || user?.email}
              </span>
            </span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1 py-1">
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                dark ? 'bg-primary-600 text-white' : 'bg-navy-800 text-white'
              }`}
            >
              {user?.initials || initialsOf(user?.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className={`truncate text-[11.5px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
                {user?.name}
              </div>
              <div className={`truncate text-[9.5px] ${dark ? 'text-slate-400' : 'text-muted'}`}>
                {user?.subtitle || user?.email}
              </div>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
          className={`shrink-0 rounded-lg p-1.5 transition ${dark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:bg-slate-50 hover:text-ink'}`}
        >
          <LogOut size={15} />
        </button>
      </div>
      </aside>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </>
  )
}
