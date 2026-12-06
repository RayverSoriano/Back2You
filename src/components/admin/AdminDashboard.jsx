import { useMemo, useState } from 'react'
import {
  PackageSearch,
  PackageCheck,
  FileText,
  RotateCcw,
  ShieldAlert,
  Undo2,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import Modal from '../common/Modal'
import ItemThumb from '../common/ItemThumb'
import StatusBadge from '../common/StatusBadge'
import { timeAgo } from '../../utils/helpers'

export default function AdminDashboard() {
  const { items, claims, flags, resetAll, resetDemo } = useData()
  const { push } = useToast()
  const [confirming, setConfirming] = useState(null)
  const [feed, setFeed] = useState('all')

  const lost = items.filter((i) => i.type === 'lost').length
  const found = items.filter((i) => i.type === 'found').length
  const pendingClaims = claims.filter((c) => c.status === 'pending').length
  const returned = items.filter((i) => i.status === 'returned').length
  const claimed = items.filter((i) => i.status === 'claimed').length

  const activity = useMemo(
    () =>
      [
        ...items.map((i) => ({
          at: i.createdAt,
          text: `${i.reportedBy ? 'A student' : 'Someone'} reported ${i.name} (${i.type})`,
          id: i.id,
          name: i.name,
          photo: i.photo,
          status: i.status,
        })),
        ...claims.map((c) => {
          const item = items.find((i) => i.id === c.itemId)
          return {
            at: c.processedAt || c.claimedAt,
            text: `A claim for ${item?.name || 'an item'} was ${c.status}`,
            id: c.id,
            name: item?.name,
            photo: item?.photo,
            status: c.status,
          }
        }),
      ].sort((a, b) => new Date(b.at) - new Date(a.at)),
    [items, claims],
  )

  const feedTabs = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'matched', label: 'Matched' },
    { key: 'claimed', label: 'Claimed' },
    { key: 'returned', label: 'Returned' },
    { key: 'rejected', label: 'Rejected' },
  ]

  const filteredActivity = useMemo(
    () => (feed === 'all' ? activity : activity.filter((a) => a.status === feed)),
    [activity, feed],
  )

  const cards = [
    { label: 'Lost reports', value: lost, icon: PackageSearch, tint: 'bg-red-50 text-red-600' },
    { label: 'Found reports', value: found, icon: PackageCheck, tint: 'bg-emerald-50 text-emerald-600' },
    { label: 'Pending claims', value: pendingClaims, icon: FileText, tint: 'bg-amber-50 text-amber-600' },
    { label: 'Claimed lost', value: claimed, icon: PackageSearch, tint: 'bg-teal-50 text-teal-600' },
    { label: 'Returned items', value: returned, icon: Undo2, tint: 'bg-blue-50 text-blue-600' },
    { label: 'Flagged students', value: flags.length, icon: ShieldAlert, tint: 'bg-red-50 text-red-600' },
  ]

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500">Overview of the whole lost &amp; found desk.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setConfirming('demo')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={13} /> Reset demo data
          </button>
          <button
            type="button"
            onClick={() => setConfirming('all')}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <ShieldAlert size={13} /> Full reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}>
              <Icon size={17} />
            </span>
            <p className="text-2xl font-extrabold text-slate-900">{value}</p>
            <p className="text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Activity log</h2>
          <div className="flex flex-wrap gap-1.5">
            {feedTabs.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFeed(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  feed === key
                    ? 'bg-primary-600 text-white shadow'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {filteredActivity.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            No activity for â€œ{feedTabs.find((t) => t.key === feed)?.label}â€ yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-50">
            {filteredActivity.slice(0, 12).map((a) => (
              <li key={a.id + a.at} className="flex items-center gap-3 px-5 py-3 text-sm">
                {a.photo ? (
                  <ItemThumb photo={a.photo} name={a.name} size="h-9 w-9" text="text-sm" />
                ) : (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-400" />
                )}
                <span className="min-w-0 flex-1 truncate text-slate-700">{a.text}</span>
                <StatusBadge status={a.status} />
                <span className="hidden shrink-0 text-xs text-slate-400 sm:inline">{timeAgo(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={!!confirming} onClose={() => setConfirming(null)} title="Confirm reset">
        <div className="space-y-4 text-sm text-slate-600">
          <p>
            {confirming === 'demo'
              ? 'This restores the original demo items, claims and flags (your registered accounts stay intact). Continue?'
              : 'This resets EVERYTHING to the original seed â€” users, items, claims, flags and notifications. You will be signed out if your account is removed. Continue?'}
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirming(null)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={doReset}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
