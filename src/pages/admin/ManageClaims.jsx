import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import EmptyState from '../../components/common/EmptyState'

export default function ManageClaims() {
  const { user } = useAuth()
  const { claims, items, users, approveClaim, rejectClaim, requestEvidence, isFlagged } = useData()
  const { push } = useToast()
  const [filter, setFilter] = useState('all')
  const [acting, setActing] = useState(null)

  const list = useMemo(
    () =>
      claims
        .filter((c) => (filter === 'all' ? true : c.status === filter))
        .map((c) => ({ ...c, item: items.find((i) => i.id === c.itemId), claimant: users.find((u) => u.id === c.claimantId) }))
        .filter((c) => c.item)
        .sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt)),
    [claims, items, filter, users],
  )

  const tabs = [
    ['all', 'All'],
    ['approved', 'Approved'],
    ['pending', 'Pending'],
    ['returned', 'Returned'],
    ['needs-evidence', 'Needs evidence'],
    ['rejected', 'Rejected'],
  ]

  const count = (k) => (k === 'all' ? claims.length : claims.filter((c) => c.status === k).length)

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Verification Queue</p>
          <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Manage claims</h1>
          <p className="mt-1.5 text-[14px] text-muted">Compare private proof, document your decision, and keep the custody trail clear.</p>
        </div>
        <span className="w-fit rounded-full bg-warn-50 px-2.5 py-1 text-[11px] font-bold text-warn-600">● {count('pending')} AWAITING REVIEW</span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-xl px-4 py-2 text-[12px] font-semibold transition ${filter === key ? 'bg-primary-600 text-white shadow' : 'border border-line bg-white text-muted hover:bg-slate-50'}`}
          >
            {label} ({count(key)})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-5"><EmptyState title={`No ${filter} claims`} /></div>
      ) : (
        <div className="mt-5 space-y-3">
          {list.map((c) => {
            const flagged = c.claimant && isFlagged(c.claimant.id)
            return (
              <div key={c.id} className="rounded-2xl border border-line bg-white p-4">
                {flagged && (
                  <div className="mb-3 rounded-xl bg-danger-50 px-3 py-2 text-xs font-medium text-danger-600">
                    ⚠ This claimant is flagged as a false claimant. Review extra carefully.
                  </div>
                )}
                <div className="flex flex-wrap items-start gap-3">
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-300">
                    {c.item.photo && <img src={c.item.photo} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{c.item.name}</p>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-muted">{c.item.category} · {c.item.location}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <span>Claimant: <strong className="text-ink">{c.claimant?.name || 'Unknown'}</strong> ({c.claimant?.studentId || '—'})</span>
                      <span>{formatDateTime(c.claimedAt)}</span>
                    </div>
                    <div className="mt-2 rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Proof · {c.proofType || 'Unique description'}</p>
                      <p className="text-sm text-ink">{c.proof}</p>
                      {c.message && (<><p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-muted">Message</p><p className="text-sm text-muted">{c.message}</p></>)}
                      {c.notes && <p className="mt-2 text-xs text-muted">Admin note: {c.notes}</p>}
                      {c.item.hiddenDetails && (
                        <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-700">🔒 Registered hidden details: {c.item.hiddenDetails}</p>
                      )}
                    </div>
                  </div>
                </div>
                {c.status === 'pending' && (
                  <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                    <button onClick={() => setActing({ claim: c, mode: 'approve' })} className="rounded-xl bg-ok-600 px-4 py-2 text-xs font-semibold text-white hover:bg-ok-600/90">✓ Approve &amp; reserve</button>
                    <button onClick={() => setActing({ claim: c, mode: 'evidence' })} className="rounded-xl bg-fuchsia-50 px-4 py-2 text-xs font-semibold text-fuchsia-700 hover:bg-fuchsia-100">? Request more evidence</button>
                    <button onClick={() => setActing({ claim: c, mode: 'reject' })} className="rounded-xl bg-danger-50 px-4 py-2 text-xs font-semibold text-danger-600 hover:bg-red-100">✕ Reject</button>
                  </div>
                )}
                {c.status === 'approved' && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs text-muted">Claimed {timeAgo(c.claimedAt)} · approved {timeAgo(c.processedAt)}</span>
                    <span className="rounded-lg bg-primary-50 px-2.5 py-1.5 text-xs font-semibold text-primary-600">📦 Hand over at the Release desk</span>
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
            } else if (acting.mode === 'reject') {
              rejectClaim(acting.claim.id, user?.id, notes)
              push('Claim rejected.', 'success')
            } else {
              requestEvidence(acting.claim.id, user?.id, notes)
              push('Requested more evidence from the claimant.', 'success')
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
  const titles = { approve: 'Approve claim', reject: 'Reject claim', evidence: 'Request evidence' }
  const btn = { approve: 'bg-ok-600 hover:bg-ok-600/90', reject: 'bg-danger-600 hover:bg-red-700', evidence: 'bg-fuchsia-600 hover:bg-fuchsia-700' }
  const desc = {
    approve: 'Reserve this item for the claimant. A claimant record is created automatically.',
    reject: 'The claimant will be notified. Their record is kept for traceability.',
    evidence: 'Ask the claimant to submit more proof before you decide.',
  }
  return (
    <Modal open onClose={onClose} title={titles[mode]}>
      <form onSubmit={(e) => { e.preventDefault(); onConfirm(notes.trim()) }} className="space-y-4 text-sm text-muted">
        <p>{desc[mode]}</p>
        <div className="rounded-xl bg-slate-50 p-3 text-xs">
          <p>Item: <strong className="text-ink">{claim.item?.name}</strong></p>
          <p>Claimant: <strong className="text-ink">{claim.claimant?.name || 'Unknown'}</strong> (ID: {claim.claimant?.studentId || '—'})</p>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-muted">Admin note (optional)</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-primary-500" placeholder="e.g. Claimant described the contents correctly." />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 font-semibold text-muted hover:bg-slate-100">Cancel</button>
          <button type="submit" className={`rounded-xl px-4 py-2 font-semibold text-white ${btn[mode]}`}>{titles[mode]}</button>
        </div>
      </form>
    </Modal>
  )
}
