import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BellRing,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Info,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { timeAgo } from '../../utils/helpers'
import PageHero from '../../components/student/PageHero'
import { Chip } from '../../components/student/Filters'

function toneFor(type) {
  if (type === 'rejected') return { cls: 'bg-danger-50 text-danger-600', Icon: XCircle }
  if (type === 'found' || type === 'claim') return { cls: 'bg-emerald-50 text-emerald-600', Icon: CheckCircle2 }
  if (type === 'reminder') return { cls: 'bg-violet-50 text-violet-600', Icon: CalendarClock }
  return { cls: 'bg-primary-50 text-primary-600', Icon: Info }
}

export default function Notifications() {
  const { user } = useAuth()
  const { notifsFor, unreadCount, markAllRead, markRead, claims, items } = useData()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')

  const stored = useMemo(() => (user ? notifsFor(user.id) : []), [user, notifsFor])
  const unread = user ? unreadCount(user.id) : 0

  // Reminders are derived from live data, so they never go stale.
  const reminders = useMemo(() => {
    const approved = claims
      .filter((c) => c.claimantId === user?.id && c.status === 'approved')
      .map((c) => {
        const item = items.find((i) => i.id === c.itemId)
        return {
          id: `rem-pickup-${c.id}`,
          title: 'Pickup reminder',
          body: `Please collect “${item?.name || 'your item'}” within 7 days at Student Union 112.`,
          type: 'reminder',
          itemId: c.itemId,
          createdAt: c.processedAt || c.claimedAt,
          read: true,
          synthetic: true,
        }
      })

    const waiting = items
      .filter((i) => i.reportedBy === user?.id && i.status === 'pending')
      .map((i) => ({
        id: `rem-review-${i.id}`,
        title: 'Report under review',
        body: `Your ${i.type} report for “${i.name}” is still being reviewed by the staff.`,
        type: 'reminder',
        itemId: i.id,
        createdAt: i.createdAt,
        read: true,
        synthetic: true,
      }))

    return [...approved, ...waiting].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [claims, items, user])

  const updates = stored
  const all = useMemo(
    () => [...stored, ...reminders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [stored, reminders],
  )

  const visible = tab === 'all' ? all : tab === 'updates' ? updates : reminders

  function open(n) {
    if (!n.synthetic) markRead(n.id)
    if (n.itemId) navigate('/app/student/browse')
    else navigate('/app/student/help')
  }

  return (
    <div className="space-y-5">
      <PageHero
        size="sm"
        title="Notifications"
        subtitle="Stay updated with the latest activity."
        photo={null}
        art={<BellArt />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Chip active={tab === 'all'} onClick={() => setTab('all')}>
            All ({all.length})
          </Chip>
          <Chip active={tab === 'updates'} onClick={() => setTab('updates')}>
            Updates ({updates.length})
          </Chip>
          <Chip active={tab === 'reminders'} onClick={() => setTab('reminders')}>
            Reminders ({reminders.length})
          </Chip>
        </div>

        <button
          type="button"
          onClick={() => user && markAllRead(user.id)}
          disabled={unread === 0}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-primary-600 transition hover:underline disabled:cursor-default disabled:text-slate-400 disabled:no-underline"
        >
          <CheckCheck size={14} /> Mark all as read
        </button>
      </div>

      <div className="overflow-hidden rounded-[18px] border border-line bg-white soft-card">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 px-6 py-14 text-center">
            <BellRing className="h-9 w-9 text-slate-300" />
            <p className="text-[13px] font-semibold text-ink">You&apos;re all caught up</p>
            <p className="text-[11px] text-muted">New activity about your reports and claims will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((n) => {
              const { cls, Icon } = toneFor(n.type)
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => open(n)}
                    className={`group flex w-full items-start gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50/80 sm:px-5 ${
                      !n.read ? 'bg-primary-50/35' : ''
                    }`}
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${cls}`}>
                      <Icon size={16} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-3">
                        <span className="text-[12.5px] font-semibold text-ink">{n.title}</span>
                        <span className="shrink-0 text-[10px] text-muted">{timeAgo(n.createdAt)}</span>
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{n.body}</span>
                    </span>

                    <span className="mt-2 flex shrink-0 items-center gap-1.5">
                      {!n.read && <span className="h-2 w-2 rounded-full bg-primary-500" aria-label="Unread" />}
                      <ChevronRight size={14} className="text-slate-300 transition group-hover:text-slate-400" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function BellArt() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
      <path
        d="M32 10c-8 0-13 6-13 14v8c0 3-1.4 5.6-3.4 8-1 1.2-.2 3.2 1.4 3.2h30c1.6 0 2.4-2 1.4-3.2-2-2.4-3.4-5-3.4-8v-8c0-8-5-14-13-14z"
        fill="white"
        fillOpacity="0.94"
      />
      <path d="M26 47a6 6 0 0012 0" stroke="white" strokeWidth="4" strokeLinecap="round" />
      <circle cx="48" cy="14" r="3" fill="#FDE68A" />
      <circle cx="15" cy="20" r="2" fill="#BFD3FE" />
      <circle cx="51" cy="26" r="1.6" fill="#BFD3FE" />
    </svg>
  )
}
