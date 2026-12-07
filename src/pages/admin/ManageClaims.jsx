import { useMemo, useState } from 'react'
import { Check, Eye, Search, ShieldAlert, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, formatDateTime } from '../../utils/helpers'
import Modal from '../../components/common/Modal'
import {
  AdminThumb,
  Button,
  PageHeader,
  SearchField,
  StatusPill,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

const TABS = [
  ['all', 'All'],
  ['pending', 'Pending'],
  ['approved', 'Approved'],
  ['rejected', 'Rejected'],
  ['needs-evidence', 'Needs evidence'],
  ['returned', 'Returned'],
]

export default function ManageClaims() {
  const { user } = useAuth()
  const { claims, items, users, approveClaim, rejectClaim, requestEvidence, isFlagged } = useData()
  const { push } = useToast()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const enriched = useMemo(
    () =>
      claims
        .map((c) => ({
          ...c,
          item: items.find((i) => i.id === c.itemId),
          claimant: users.find((u) => u.id === c.claimantId),
        }))
        .filter((c) => c.item)
        .sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt)),
    [claims, items, users],
  )

  const count = (key) => (key === 'all' ? enriched.length : enriched.filter((c) => c.status === key).length)

  const list = useMemo(
    () =>
      enriched
        .filter((c) => (filter === 'all' ? true : c.status === filter))
        .filter((c) => {
          if (!query.trim()) return true
          const k = query.toLowerCase()
          return [c.item.name, c.claimant?.name, c.claimant?.studentId, c.id].join(' ').toLowerCase().includes(k)
        }),
    [enriched, filter, query],
  )

  function decide(mode, notes) {
    if (!selected) return
    if (mode === 'approve') {
      approveClaim(selected.id, user?.id, notes)
      push('Claim approved. Item reserved for the claimant.', 'success')
    } else if (mode === 'reject') {
      rejectClaim(selected.id, user?.id, notes)
      push('Claim rejected.', 'success')
    } else {
      requestEvidence(selected.id, user?.id, notes)
      push('Requested more evidence from the claimant.', 'success')
    }
    setSelected(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Claims" subtitle="Review and manage item claim requests.">
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10.5px] font-bold text-amber-600">
          {count('pending')} awaiting review
        </span>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${
              filter === key
                ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/25'
                : 'border border-line bg-white text-slate-500 hover:text-ink'
            }`}
          >
            {label} ({count(key)})
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <SearchField value={query} onChange={setQuery} placeholder="Search claim, item or claimant…" />
        <span className="text-[10.5px] text-muted">
          <b className="text-ink">{list.length}</b> claim{list.length === 1 ? '' : 's'}
        </span>
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Search className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">No {filter === 'all' ? '' : filter} claims</p>
          <p className="text-[11px] text-muted">New ownership claims will appear here.</p>
        </div>
      ) : (
        <TableShell>
          <table className="w-full min-w-[760px]">
            <thead className="bg-[#F8FAFF]">
              <tr>
                <th className={th}>#</th>
                <th className={th}>Item</th>
                <th className={th}>Claimant</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={c.id} className="border-t border-line/70 transition hover:bg-primary-50/30">
                  <td className={td}>{String(i + 1).padStart(2, '0')}</td>
                  <td className={td}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AdminThumb item={c.item} className="h-9 w-9 rounded-lg" />
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-ink">{c.item.name}</p>
                        <p className="truncate text-[10px] text-muted">{c.item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <p className="text-[11.5px] font-semibold text-ink">{c.claimant?.name || 'Unknown'}</p>
                    <p className="text-[10px] text-muted">{c.claimant?.studentId || c.claimant?.email || '—'}</p>
                  </td>
                  <td className={td}>{formatDate(c.claimedAt)}</td>
                  <td className={td}><StatusPill status={c.status} /></td>
                  <td className={td}>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(c)}
                        aria-label={`Review claim for ${c.item.name}`}
                        className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                      >
                        <Eye size={12} />
                      </button>
                      {c.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          aria-label="Approve claim"
                          className="grid h-7 w-7 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100"
                        >
                          <Check size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      {selected && (
        <ClaimReview
          key={selected.id + selected.status}
          claim={selected}
          flagged={Boolean(selected.claimant && isFlagged(selected.claimant.id))}
          onClose={() => setSelected(null)}
          onDecide={decide}
        />
      )}
    </div>
  )
}

function ClaimReview({ claim, flagged, onClose, onDecide }) {
  const [notes, setNotes] = useState('')
  const pending = claim.status === 'pending'

  return (
    <Modal open onClose={onClose} title={`Claim · ${claim.item.name}`} wide>
      <div className="space-y-3">
        {flagged && (
          <div className="flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2 text-[11px] font-medium text-danger-600">
            <ShieldAlert size={14} className="mt-0.5 shrink-0" />
            This claimant is flagged as a false claimant. Review extra carefully.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={claim.status} />
          <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[10px] font-semibold text-primary-600">
            {claim.item.category}
          </span>
          <span className="text-[10px] text-muted">{formatDateTime(claim.claimedAt)}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">Item</p>
            <div className="mt-1.5 flex items-center gap-2.5">
              <AdminThumb item={claim.item} className="h-10 w-10 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-ink">{claim.item.name}</p>
                <p className="truncate text-[10px] text-muted">{claim.item.location}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-line p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">Claimant</p>
            <p className="mt-1 text-[12px] font-semibold text-ink">{claim.claimant?.name || 'Unknown'}</p>
            <p className="text-[10px] text-muted">
              {claim.claimant?.studentId || '—'} · {claim.claimant?.course || claim.claimant?.email}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3.5">
          <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">
            Proof · {claim.proofType || 'Unique description'}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink">{claim.proof}</p>
          {claim.message && (
            <>
              <p className="mt-2.5 text-[9.5px] font-bold uppercase tracking-wide text-muted">Message</p>
              <p className="text-[11.5px] leading-relaxed text-muted">{claim.message}</p>
            </>
          )}
          {claim.item.hiddenDetails && (
            <p className="mt-2.5 rounded-lg bg-amber-50 px-2.5 py-2 text-[10.5px] text-amber-700">
              Registered hidden details: {claim.item.hiddenDetails}
            </p>
          )}
          {claim.notes && <p className="mt-2 text-[10.5px] text-muted">Admin note: {claim.notes}</p>}
        </div>

        {pending ? (
          <>
            <label className="block">
              <span className="text-[11px] font-semibold text-ink">Admin note (optional)</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="e.g. Claimant described the contents correctly."
                className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-[12px] outline-none focus:border-primary-400"
              />
            </label>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => onDecide('reject', notes.trim())}>
                <X size={13} /> Reject
              </Button>
              <Button variant="soft" onClick={() => onDecide('evidence', notes.trim())}>
                Request evidence
              </Button>
              <Button onClick={() => onDecide('approve', notes.trim())}>
                <Check size={13} /> Approve claim
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
            <p className="text-[10.5px] text-muted">
              {claim.status === 'approved'
                ? 'Approved — hand over at the Release desk.'
                : 'This claim is closed for review.'}
            </p>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}
