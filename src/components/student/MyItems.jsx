import { useMemo, useState } from 'react'
import { ClipboardList, Hand, X, Eye } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { formatDateTime, photoForViewer } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import Modal from '../common/Modal'

export default function MyItems() {
  const { user } = useAuth()
  const { items, claims, cancelPendingClaim, users } = useData()
  const [viewing, setViewing] = useState(null)

  const myReports = useMemo(
    () => items.filter((i) => i.reportedBy === user?.id) || [],
    [items, user],
  )
  const myClaims = useMemo(
    () =>
      claims
        .filter((c) => c.claimantId === user?.id && c.status !== 'cancelled')
        .map((c) => ({ ...c, item: items.find((i) => i.id === c.itemId) }))
        .filter((c) => c.item) || [],
    [claims, items, user],
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My items</h1>
        <p className="text-sm text-slate-500">Everything you reported and claimed.</p>
      </div>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-slate-700 uppercase">
          <ClipboardList size={15} className="text-primary-600" /> My reports ({myReports.length})
        </h2>
        {myReports.length === 0 ? (
          <EmptyState title="No reports yet" hint="Report a found or lost item and it will show up here." />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {myReports.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {photoForViewer(item, 'student') ? (
                      <img src={photoForViewer(item, 'student')} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-black text-primary-200">
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.type} Â· {item.category} Â· {item.location}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Eye size={13} />
                    {claims.filter((c) => c.itemId === item.id && c.status === 'pending').length} pending
                    claim{claims.filter((c) => c.itemId === item.id && c.status === 'pending').length === 1 ? '' : 's'}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setViewing(item)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-slate-700 uppercase">
          <Hand size={15} className="text-primary-600" /> My claims ({myClaims.length})
        </h2>
        {myClaims.length === 0 ? (
          <EmptyState title="No claims yet" hint="Find a found item and tap â€œThis is mineâ€ to claim it." />
        ) : (
          <div className="space-y-3">
            {myClaims.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-nowrap">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {photoForViewer(c.item, 'student') ? (
                    <img src={photoForViewer(c.item, 'student')} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-black text-primary-200">
                      {c.item.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{c.item.name}</p>
                  <p className="text-xs text-slate-500">
                    Claimed {formatDateTime(c.claimedAt)} Â· {c.item.location}
                  </p>
                </div>
                <StatusBadge status={c.status} />
                {c.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => cancelPendingClaim(c.id)}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <X size={12} /> Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name}>
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="flex gap-2">
              <StatusBadge status={viewing.status} />
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase text-white ${viewing.type === 'lost' ? 'bg-red-500' : 'bg-emerald-500'}`}>
                {viewing.type}
              </span>
            </div>
            <p className="text-slate-600">{viewing.description}</p>
            <p className="text-xs text-slate-500">
              {viewing.location} Â· reported {formatDateTime(viewing.createdAt)}
            </p>
            {claims.filter((c) => c.itemId === viewing.id).length > 0 && (
              <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Claimants</p>
                {claims
                  .filter((c) => c.itemId === viewing.id)
                  .map((c) => {
                    const who = users.find((u) => u.id === c.claimantId)
                    return (
                      <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate text-slate-700">{who?.name || 'Unknown'}</span>
                        <StatusBadge status={c.status} />
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
