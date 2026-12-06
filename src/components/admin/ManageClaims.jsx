import { useMemo, useState } from 'react'
import {
  Check,
  X,
  ShieldAlert,
  Eye,
  PackageCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'
import Modal from '../common/Modal'
import EmptyState from '../common/EmptyState'
import ItemThumb from '../common/ItemThumb'
import { TextArea } from '../common/Field'

export default function ManageClaims() {
  const { user } = useAuth()
  const { claims, items, users, approveClaim, rejectClaim, isFlagged } = useData()
  const { push } = useToast()
  const [filter, setFilter] = useState('pending')
  const [acting, setActing] = useState(null)

  const list = useMemo(
    () =>
      claims
        .filter((c) => (filter === 'all' ? true : c.status === filter))
        .map((c) => ({
          ...c,
          item: items.find((i) => i.id === c.itemId),
          claimant: users.find((u) => u.id === c.claimantId),
        }))
        .filter((c) => c.item)
        .sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt)),
    [claims, items, filter, users],
  )

  const claimant = (id) => users.find((u) => u.id === id)

  const tabs = [
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'returned', label: 'Returned' },
    { key: 'all', label: 'All' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Claim requests</h1>
        <p className="text-sm text-slate-500">Verify proof, approve or reject claims. Hand-over happens at the Release desk.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              filter === key
                ? 'bg-primary-600 text-white shadow'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title={`No ${filter} claims`} />
      ) : (
        <div className="space-y-3">
          {list.map((c) => {
            const who = claimant(c.claimantId)
            const flagged = who && isFlagged(who.id)
            return (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                {flagged && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                    This claimant is flagged as a false claimant. Review extra carefully.
                  </div>
                )}
                <div className="flex flex-wrap items-start gap-3">
                  <ItemThumb photo={c.item.photo} name={c.item.name} size="h-12 w-12" text="text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{c.item.name}</p>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {c.item.category} Â· {c.item.location}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        Claimant: <strong>{who?.name || 'Unknown'}</strong> ({who?.studentId || 'â€”'})
                      </span>
                      <span>{formatDateTime(c.claimedAt)}</span>
                    </div>
                    <div className="mt-2 rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">Proof</p>
                      <p className="text-sm text-slate-700">{c.proof}</p>
                      {c.message && (
                        <>
                          <p className="mt-2 text-[11px] font-bold tracking-wide text-slate-500 uppercase">Message</p>
                          <p className="text-sm text-slate-600">{c.message}</p>
                        </>
                      )}
                      {c.notes && (
                        <p className="mt-2 text-xs text-slate-400">Admin note: {c.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
                {c.status === 'pending' && (
                  <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setActing({ claim: c, mode: 'approve' })}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check size={14} /> Approve &amp; reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => setActing({ claim: c, mode: 'reject' })}
                      className="flex items-center gap-1.5 rounded-xl bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                    >
                      <X size={14} /> Reject
                    </button>
                  </div>
                )}
                {c.status === 'approved' && (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <span className="mr-auto flex items-center gap-1 text-xs text-slate-400">
                      <Eye size={13} /> Claimed {timeAgo(c.claimedAt)} Â· approved {timeAgo(c.processedAt)}
                    </span>
                    <span className="flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-600">
                      <PackageCheck size={13} /> Hand over at the Release desk
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {acting && (
        <ActionModal
          claim={acting.claim}
          mode={acting.mode}
          onClose={() => setActing(null)}
          onConfirm={(notes) => {
            if (acting.mode === 'approve') {
              approveClaim(acting.claim.id, user?.id, notes)
              push('Claim approved. Item reserved for the claimant.', 'success')
            } else {
              rejectClaim(acting.claim.id, user?.id, notes)
              push('Claim rejected.', 'success')
            }
            setActing(null)
          }}
        />
      )}
    </div>
  )
}

function ActionModal({ claim, mode, onClose, onConfirm }) {
  const [notes, setNotes] = useState('')
  const titles = { approve: 'Approve claim', reject: 'Reject claim' }
  const buttons = {
    approve: { label: 'Approve claim', cls: 'bg-emerald-600 hover:bg-emerald-700' },
    reject: { label: 'Reject claim', cls: 'bg-red-600 hover:bg-red-700' },
  }
  const desc = {
    approve: 'Reserve this item for the claimant. A claimant record is created automatically.',
    reject: 'The claimant will be notified. Their record is kept for traceability.',
  }
  return (
    <Modal open onClose={onClose} title={titles[mode]}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onConfirm(notes.trim())
        }}
        className="space-y-4 text-sm text-slate-600"
      >
        <p>{desc[mode]}</p>
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-xs">
          <ItemThumb
            photo={claim.item?.photo}
            name={claim.item?.name}
            size="h-12 w-12"
            text="text-base"
          />
          <div className="min-w-0">
            <p>
              Item: <strong>{claim.item?.name}</strong>
            </p>
            <p>
              Claimant: <strong>{claim.claimant?.name || 'Unknown'}</strong> (ID:{' '}
              {claim.claimant?.studentId || 'â€”'})
            </p>
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Admin note (optional)</span>
          <TextArea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Claimant described the contents correctly."
          />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 font-semibold text-slate-500 hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className={`rounded-xl px-4 py-2 font-semibold text-white ${buttons[mode].cls}`}>
            {buttons[mode].label}
          </button>
        </div>
      </form>
    </Modal>
  )
}
