import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { timeAgo } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'

export default function Dashboard() {
  const { items, claims, users, resetDemo, resetAll } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(null)

  const lost = items.filter((i) => i.type === 'lost').length
  const found = items.filter((i) => i.type === 'found').length
  const pendingClaims = claims.filter((c) => c.status === 'pending').length
  const approvedClaims = claims.filter((c) => c.status === 'approved').length
  const returned = items.filter((i) => i.status === 'returned').length
  const matchedCount = items.filter((i) => i.matchedWith).length / 2
  const unclaimedCount = items.filter((i) => i.status === 'unclaimed').length
  const recoveryRate = items.length ? Math.round((returned / items.length) * 100) : 0

  const cards = [
    ['Active posts', String(items.filter((i) => !['returned', 'archived', 'unclaimed'].includes(i.status)).length), 'LIVE', 'bg-primary-50 text-primary-600'],
    ['Claims awaiting review', String(pendingClaims), pendingClaims ? '+ACTION' : 'CLEAR', 'bg-warn-50 text-warn-600'],
    ['Ready for release', String(approvedClaims), 'PICKUP', 'bg-ok-50 text-ok-600'],
    ['Recovery rate', `${recoveryRate}%`, matchedCount ? `${matchedCount} MATCHED` : '—', 'bg-indigo-50 text-indigo-600'],
  ]

  const activity = useMemo(
    () =>
      [
        ...items.map((i) => ({
          at: i.createdAt,
          id: i.id,
          text: `${i.type === 'found' ? 'Found' : 'Lost'} report · ${i.name}`,
          sub: `${i.category} · ${i.location}`,
          status: i.status,
          icon: '▦',
        })),
        ...claims.map((c) => {
          const item = items.find((i) => i.id === c.itemId)
          return {
            at: c.processedAt || c.claimedAt,
            id: c.id,
            text: `Claim ${c.status} · ${item?.name || 'item'}`,
            sub: `Claimant ${users.find((u) => u.id === c.claimantId)?.name || 'student'}`,
            status: c.status,
            icon: '✓',
          }
        }),
      ]
        .sort((a, b) => new Date(b.at) - new Date(a.at))
        .slice(0, 6),
    [items, claims, users],
  )

  const topCategories = useMemo(() => {
    const counts = {}
    items.forEach((i) => { counts[i.category] = (counts[i.category] || 0) + 1 })
    const max = Math.max(1, ...Object.values(counts))
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, n]) => ({ label, n, pct: Math.round((n / max) * 100) }))
  }, [items])

  function doReset() {
    if (confirming === 'demo') {
      resetDemo()
      push('Demo data restored. New items/claims added after seeding are gone.', 'success')
    } else if (confirming === 'all') {
      resetAll()
      push('All local data reset to seed. Signed out.', 'success')
    }
    setConfirming(null)
  }

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Operations Overview</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Good day, Maya</h1>
      <p className="mt-1.5 text-[14px] text-muted">Here&apos;s the current Back2You workload across Northbridge University.</p>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
        <button onClick={() => setConfirming('demo')} className="rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-[12px] font-bold text-ink">⟳ Reset demo data</button>
        <button onClick={() => navigate('/app/admin/posts')} className="rounded-[10px] bg-primary-600 px-3.5 py-2.5 text-[12px] font-bold text-white">+ Create post</button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([l, v, tag, tone]) => (
          <div key={l} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>▦</span>
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${tone}`}>{tag}</span>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-ink">{v}</p>
            <p className="text-[11px] text-muted">{l}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_300px]">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-bold text-ink">Inventory mix</p>
              <p className="text-[11px] text-muted">Lost vs found reports</p>
            </div>
            <div className="flex gap-4 text-[10px] text-muted">
              <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-primary-600" />Lost {lost}</span>
              <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-warn-600" />Found {found}</span>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {[
              ['Lost reports', lost, 'bg-primary-600'],
              ['Found reports', found, 'bg-warn-600'],
              ['Returned', returned, 'bg-ok-600'],
            ].map(([l, v, c]) => (
              <div key={l}>
                <div className="flex justify-between text-[11px] text-muted"><span>{l}</span><b className="text-ink">{v}</b></div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${c}`} style={{ width: `${Math.max(4, (v / Math.max(1, items.length)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-bold text-ink">Queue health</p>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pendingClaims > 5 ? 'bg-warn-50 text-warn-600' : 'bg-ok-50 text-ok-600'}`}>{pendingClaims > 5 ? '● BUSY' : '● ON TARGET'}</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] text-muted"><span>Pending claims</span><b className="text-ink">{pendingClaims}</b></div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-warn-600" style={{ width: `${Math.min(100, pendingClaims * 12)}%` }} /></div>
          <div className="mt-4 flex items-center justify-between text-[11px] text-muted"><span>Approved (ready)</span><b className="text-ink">{approvedClaims}</b></div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-ok-600" style={{ width: `${Math.min(100, approvedClaims * 20)}%` }} /></div>
          <div className="mt-4 flex items-center justify-between text-[11px] text-muted"><span>Unclaimed items</span><b className="text-ink">{unclaimedCount}</b></div>
          <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-orange-400" style={{ width: `${Math.min(100, unclaimedCount * 25)}%` }} /></div>
          <button onClick={() => navigate('/app/admin/claims')} className="mt-4 w-full rounded-[10px] border border-line py-2.5 text-[12px] font-bold text-ink">Open claim queue</button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_300px]">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-bold text-ink">Recent activity</p>
            <button onClick={() => navigate('/app/admin/posts')} className="text-[11px] font-bold text-primary-600">View all posts</button>
          </div>
          {activity.length === 0 ? (
            <p className="py-8 text-center text-[12px] text-muted">No activity yet.</p>
          ) : (
            activity.map((a) => (
              <div key={a.id + a.at} className="flex items-center gap-3 border-b border-slate-50 py-3 last:border-0">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-ink">{a.text}</p>
                  <p className="truncate text-[11px] text-muted">{a.sub}</p>
                </div>
                <StatusBadge status={a.status} />
                <span className="hidden shrink-0 text-[10px] text-muted sm:inline">{timeAgo(a.at)}</span>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-[14px] font-bold text-ink">Top categories</p>
          {topCategories.length === 0 ? (
            <p className="py-6 text-center text-[12px] text-muted">No items yet.</p>
          ) : (
            topCategories.map(({ label, n, pct }) => (
              <div key={label} className="mt-4">
                <div className="flex justify-between text-[11px] text-muted"><span>{label}</span><b className="text-ink">{n}</b></div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-primary-600" style={{ width: `${pct}%` }} /></div>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal open={!!confirming} onClose={() => setConfirming(null)} title="Confirm reset">
        <div className="space-y-4 text-sm text-muted">
          <p>
            {confirming === 'demo'
              ? 'This restores the original demo items, claims and flags (your registered accounts stay intact). Continue?'
              : 'This resets EVERYTHING to the original seed — users, items, claims, flags and notifications. Continue?'}
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setConfirming(null)} className="rounded-xl px-4 py-2 font-semibold text-muted hover:bg-slate-100">Cancel</button>
            <button onClick={doReset} className="rounded-xl bg-danger-600 px-4 py-2 font-semibold text-white hover:bg-red-700">Confirm</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
