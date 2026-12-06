import { Link, NavLink } from 'react-router-dom'
import { LogOut, X } from 'lucide-react'

export default function Sidebar({ brand = 'STUDENT PORTAL', links, user, onLogout, open = false, onClose }) {
  return (
    <aside
      style={{ '--sidebar-x': open ? '0%' : '-100%' }}
      className="sidebar-panel fixed inset-y-0 left-0 z-50 flex w-[232px] shrink-0 flex-col overflow-y-auto bg-navy-900 text-white lg:sticky lg:top-0 lg:bottom-auto lg:z-auto lg:h-svh"
    >
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-[10px] bg-white">
          <img src="/logo-mark.png" alt="" className="h-7 w-7 object-contain" />
        </span>
        <div className="min-w-0">
          <div className="text-[15px] font-bold leading-tight">Back2You</div>
          <div className="truncate text-[9px] font-semibold tracking-[0.14em] text-slate-400">{brand}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {links.map(({ to, label, icon: Icon, header }) =>
          header ? (
            <Link
              key={`${to}-${label}`}
              to={to}
              onClick={onClose}
              className="relative flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2.5 text-[13px] font-semibold text-white transition hover:bg-white/10"
            >
              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-blue-500" />
              <Icon size={15} className="text-blue-400" />
              {label}
            </Link>
          ) : (
          <NavLink
            key={`${to}-${label}`}
            to={to}
            onClick={onClose}
            end={to.endsWith('browse') || to.endsWith('admin')}
            className={({ isActive }) =>
              `relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition ${
                isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-amber-500" />}
                <Icon size={15} className={isActive ? 'text-amber-400' : 'text-slate-400'} />
                {label}
              </>
            )}
          </NavLink>
          )
        )}
      </nav>

      <div className="mx-3 mt-6 rounded-xl bg-white/5 p-4">
        <div className="flex items-center gap-1.5 text-[12px] font-bold text-white">
          <span className="text-amber-400">?</span> Need help?
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
          Visit Campus Safety in Student Union 112 or call ext. 4420.
        </p>
      </div>

      <div className="mt-auto flex items-center gap-2.5 border-t border-white/10 p-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-[12px] font-bold">
          {user?.initials || 'U'}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-semibold">{user?.name}</div>
          <div className="truncate text-[10px] text-slate-400">{user?.email}</div>
        </div>
        <button onClick={onLogout} className="text-slate-400 hover:text-white" title="Sign out">
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}
