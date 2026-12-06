import { useMemo, useState } from 'react'
import { PackageCheck, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import Modal from '../common/Modal'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import ItemThumb from '../common/ItemThumb'

export default function ReleaseDesk() {
  const { user } = useAuth()
  const { items, claims, users, releaseClaim, isFlagged } = useData()
  const { push } = useToast()
  const [releasing, setReleasing] = useState(null)

  const ready = useMemo(
    () =>
      claims
        .filter((c) => c.status === 'approved')
        .map((c) => ({
          claim: c,
          item: items.find((i) => i.id === c.itemId),
          claimant: users.find((u) => u.id === c.claimantId),
        }))
        .filter((r) => r.item && r.claimant)
        .sort((a, b) => new Date(b.claim.processedAt) - new Date(a.claim.processedAt)),
    [claims, items, users],
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Release desk</h1>
        <p className="text-sm text-slate-500">
          Approved claims only. This is where you hand the item to the claimant and finalize the
          record with who claimed it.
        </p>
      </div>

      {ready.length === 0 ? (
        <EmptyState
          title="Nothing to release yet"
          hint="When a claim is approved it appears here. Only approved claims are listed."
        />
      ) : (
        <div className="space-y-3">
          {ready.map(({ claim, item, claimant }) => {
            const flagged = isFlagged(claimant.id)
            return (
              <div key={claim.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                {flagged && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                    This claimant is flagged as a false claimant.
                  </div>
                )}
                <div className="flex flex-wrap items-start gap-4">
                  <ItemThumb photo={item.photo} name={item.name} size="h-14 w-14" text="text-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Reported by {users.find((u) => u.id === item.reportedBy)?.name || 'Unknown'} Â·{' '}
                      {item.location} Â· {formatDateTime(item.createdAt)}
                    </p>
                    <div className="mt-2 rounded-xl bg-emerald-50 p-3">
                      <p className="text-[11px] font-bold tracking-wide text-emerald-700 uppercase">
                        Claimant
                      </p>
                      <p className="text-sm font-semibold text-slate-900">{claimant.name}</p>
                      <p className="text-xs text-slate-500">
                        {claimant.studentId} Â· {claimant.course} Â· {claimant.contact} Â·{' '}
                        {claimant.email}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Claimed {timeAgo(claim.claimedAt)} Â· Approved {timeAgo(claim.processedAt)} Â·{' '}
                        {formatDateTime(claim.processedAt)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">Proof: {claim.proof}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReleasing({ claim, item, claimant })}
                      className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <PackageCheck size={15} /> Hand over item
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {releasing && (
        <Modal open onClose={() => setReleasing(null)} title="Record release">
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              Confirm that <strong>{releasing.claimant.name}</strong> picked up{' '}
              <strong>{releasing.item.name}</strong> in person. This locks the claimant record as{' '}
              <strong>Released</strong> and marks the item returned.
            </p>
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-xs">
              <ItemThumb
                photo={releasing.item.photo}
                name={releasing.item.name}
                size="h-12 w-12"
                text="text-base"
              />
              <div>
                <p>
                  Claimant: <strong>{releasing.claimant.name}</strong> ({releasing.claimant.studentId})
                </p>
                <p>
                  Item: <strong>{releasing.item.name}</strong>
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReleasing(null)}
                className="rounded-xl px-4 py-2 font-semibold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  releaseClaim(releasing.claim.id, user?.id)
                  push(`${releasing.claimant.name} recorded as claimant. Item returned.`, 'success')
                  setReleasing(null)
                }}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
              >
                <PackageCheck size={15} /> Confirm hand over
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
