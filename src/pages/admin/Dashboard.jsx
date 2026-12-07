import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArchiveRestore,
  BarChart3,
  ClipboardCheck,
  Package,
  Search,
  Settings as SettingsIcon,
  Users,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/helpers'
import { CAMPUS_PHOTO, hideOnError } from '../../utils/photos'
import Modal from '../../components/common/Modal'
import ActivityChart from '../../components/admin/ActivityChart'
import {
  AdminThumb,
  Button,
  Card,
  StatCard,
  StatusPill,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

export default function Dashboard() {
  const { items, claims, users, resetDemo, campus } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const bannerPhoto = campus?.banner || CAMPUS_PHOTO
  const [search, setSearch] = useState('')
  const [confirming, setConfirming] = useState(false)

  const pendingClaims = claims.filter((c) => c.status === 'pending').length
  const returned = items.filter((i) => i.status === 'returned').length
  const recoveryRate = items.length ? Math.round((returned / items.length) * 100) : 0
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const newThisWeek = items.filter((i) => new Date(i.createdAt).getTime() > weekAgo).length

  const recentClaims = useMemo(
    () =>
      [...claims]
        .sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt))
        .slice(0, 5)
        .map((c) => ({
          ...c,
          item: items.find((i) => i.id === c.itemId),
          claimant: users.find((u) => u.id === c.claimantId),
        }))
        .filter((c) => c.item),
    [claims, items, users],
  )

  const chart = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - i)
      const next = new Date(d)
      next.setDate(next.getDate() + 1)
      const inDay = (iso) => {
        const t = new Date(iso).getTime()
        return t >= d.getTime() && t < next.getTime()
      }
      days.push({
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        found: items.filter((it) => inDay(it.createdAt) && it.type === 'found').length,
        claimed: claims.filter((c) => c.status === 'returned' && inDay(c.releasedAt || c.processedAt || c.claimedAt)).length,
      })
    }
    return days
  }, [items, claims])

  const quickActions = [
    { label: 'Manage Users', body: `${users.length} accounts`, to: '/app/admin/users', icon: Users, tone: 'bg-primary-50 text-primary-600' },
    { label: 'Manage Claims', body: `${pendingClaims} awaiting review`, to: '/app/admin/claims', icon: ClipboardCheck, tone: 'bg-amber-50 text-amber-600' },
    { label: 'View Reports', body: 'Insights & analytics', to: '/app/admin/analytics', icon: BarChart3, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'System Settings', body: 'Profile & preferences', to: '/app/admin/settings', icon: SettingsIcon, tone: 'bg-violet-50 text-violet-600' },
  ]

  function submitSearch(e) {
    e.preventDefault()
    navigate(`/app/admin/items${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`)
  }

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="hero-navy relative isolate overflow-hidden rounded-[24px] px-5 py-7 text-white sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <img
            src={bannerPhoto}
            alt=""
            onError={hideOnError}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-900/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/45 via-transparent to-navy-950/10" />
        </div>

        <div className="relative max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary-200/90">
            Operations Overview
          </p>
          <h1 className="mt-1.5 text-[26px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">
            Welcome Back, Admin!
          </h1>
          <p className="mt-1.5 text-[12px] text-white/70 sm:text-[13px]">
            Here&apos;s what&apos;s happening across the Back2You portal today.
          </p>

          <form
            onSubmit={submitSearch}
            className="mt-5 flex w-full max-w-lg items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-[0_18px_35px_-20px_rgba(2,12,40,0.8)]"
          >
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anything..."
              aria-label="Search items"
              className="h-8 min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Search"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700"
            >
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Total Items" value={items.length.toLocaleString()} delta={`+${newThisWeek} this week`} />
        <StatCard
          icon={Users}
          label="Total Users"
          value={users.length.toLocaleString()}
          delta={`${users.filter((u) => u.role === 'student').length} students`}
          tone="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          icon={ClipboardCheck}
          label="Pending Claims"
          value={pendingClaims}
          delta={pendingClaims ? 'Action needed' : 'All clear'}
          deltaTone={pendingClaims ? 'red' : 'emerald'}
          tone="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={ArchiveRestore}
          label="Returned Items"
          value={returned}
          delta={`${recoveryRate}% recovered`}
          tone="bg-violet-50 text-violet-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        {/* Recent claims */}
        <Card padded={false} className="soft-card">
          <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">Recent Claims</p>
              <p className="text-[10.5px] text-muted">Latest ownership requests</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/admin/claims')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-600 hover:underline"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          {recentClaims.length === 0 ? (
            <p className="px-5 pb-6 pt-2 text-[11.5px] text-muted">No claims submitted yet.</p>
          ) : (
            <TableShell className="rounded-none border-x-0 border-b-0">
              <table className="w-full min-w-[620px]">
                <thead className="bg-[#F8FAFF]">
                  <tr>
                    <th className={th}>#</th>
                    <th className={th}>Item</th>
                    <th className={th}>Claimant</th>
                    <th className={th}>Date</th>
                    <th className={th}>Status</th>
                    <th className={th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentClaims.map((c, i) => (
                    <tr key={c.id} className="border-t border-line/70 transition hover:bg-primary-50/30">
                      <td className={td}>{String(i + 1).padStart(2, '0')}</td>
                      <td className={td}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <AdminThumb item={c.item} className="h-8 w-8 rounded-lg" />
                          <span className="truncate text-[11.5px] font-semibold text-ink">{c.item.name}</span>
                        </div>
                      </td>
                      <td className={td}>{c.claimant?.name || 'Unknown'}</td>
                      <td className={td}>{formatDate(c.claimedAt)}</td>
                      <td className={td}><StatusPill status={c.status} /></td>
                      <td className={td}>
                        <button
                          type="button"
                          onClick={() => navigate('/app/admin/claims')}
                          aria-label={`Review claim for ${c.item.name}`}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                        >
                          <ArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </Card>

        {/* Quick actions */}
        <Card>
          <p className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">Quick Actions</p>
          <div className="mt-3 space-y-1">
            {quickActions.map(({ label, body, to, icon: Icon, tone }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(to)}
                className="group flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-slate-50"
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tone}`}>
                  <Icon size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-semibold text-ink">{label}</span>
                  <span className="block truncate text-[9.5px] text-muted">{body}</span>
                </span>
                <ArrowRight size={13} className="shrink-0 text-slate-300 transition group-hover:text-slate-400" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-3 w-full rounded-xl border border-line py-2 text-[10.5px] font-semibold text-muted transition hover:bg-slate-50 hover:text-ink"
          >
            Reset demo data
          </button>
        </Card>
      </div>

      {/* Campus activity */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">Campus Activity</p>
            <p className="text-[10.5px] text-muted">Found reports vs returned items · last 7 days</p>
          </div>
          <span className="rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-semibold text-primary-600">
            Last 7 days
          </span>
        </div>
        <div className="mt-4">
          <ActivityChart data={chart} />
        </div>
      </Card>

      <Modal open={confirming} onClose={() => setConfirming(false)} title="Reset demo data">
        <div className="space-y-4 text-sm text-muted">
          <p>
            This restores the original demo items, claims and flags. Registered accounts stay
            intact. Continue?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo()
                setConfirming(false)
                push('Demo data restored.', 'success')
              }}
            >
              Reset demo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
