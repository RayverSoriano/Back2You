import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import EmptyState from '../../components/common/EmptyState'

export default function ReleaseDesk() {
  const { items, claims, users, isFlagged } = useData()
  const { push } = useToast()
  const [code, setCode] = useState('')
  const [releasing, setReleasing] = useState(null)

  const ready = useMemo(
    () =>
      claims
        .filter((c) => c.status === 'approved')
        .map((c) => ({ claim: c, item: items.find((i) => i.id === c.itemId), claimant: users.find((u) => u.id === c.claimantId) }))
        .filter((r) => r.item && r.claimant)
        .sort((a, b) => new Date(b.claim.processedAt) - new Date(a.claim.processedAt)),
    [claims, items, users],
  )

  function findRelease() {
    const q = code.trim().toLowerCase()
    const hit = ready.find((r) => r.claim.id.toLowerCase().includes(q) || String(r.item.id).includes(q) || r.item.name.toLowerCase().includes(q) || (r.item.ref || '').toLowerCase().includes(q))
    if (hit) setReleasing(hit)
    else push('No matching approved release found.', 'error')
  }

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Physical Handover</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Release desk</h1>
      <p className="mt-1.5 text-[14px] text-muted">Verify the approved claimant, document condition, and close the custody trail.</p>

      <div className="mt-5 rounded-2xl bg-navy-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-bold text-slate-300">Find a release<br /><span className="text-[10px] font-normal text-slate-400">Search by claim ID, item ID or name</span></p>
          <span className="rounded-full bg-ok-50/10 px-2 py-0.5 text-[10px] font-bold text-ok-600">● DESK OPEN <span className="text-slate-400">8:00 AM–6:00 PM</span></span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && findRelease()} placeholder="e.g. claim-390" className="h-[42px] min-w-[160px] flex-1 rounded-[10px] bg-white px-4 text-[13px] font-semibold text-ink outline-none" />
          <button onClick={findRelease} className="rounded-[10px] bg-warn-600 px-5 py-2.5 text-[12px] font-bold text-white">🔍 Find release</button>
        </div>
      </div>

      {ready.length === 0 ? (
        <div className="mt-5"><EmptyState title="Nothing to release yet" hint="When a claim is approved it appears here." /></div>
      ) : (
        <div className="mt-5 grid grid-cols-1 items-start gap-6 xl:grid-cols-[320px_1fr]">
          <div className="rounded-2xl border border-line bg-white">
            <div className="flex items-center justify-between p-4">
              <p className="text-[13px] font-bold text-ink">Ready for pickup<br /><span className="text-[10px] font-normal text-muted">{ready.length} approved claim(s)</span></p>
              <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-600">PICKUP</span>
            </div>
            {ready.map((r) => (
              <button key={r.claim.id} onClick={() => setReleasing(r)} className={`flex w-full items-center justify-between gap-3 border-t border-slate-50 p-4 text-left hover:bg-primary-50/40 ${releasing?.claim.id === r.claim.id ? 'bg-primary-50/60' : ''}`}>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-ink">{r.item.name}</p>
                  <p className="text-[10px] text-muted">{r.claimant.name}</p>
                  <p className="text-[10px] text-muted">◷ approved {timeAgo(r.claim.processedAt)}</p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-muted">{r.claim.id}</span>
              </button>
            ))}
          </div>

          <div>
            {releasing ? (
              <div className="rounded-2xl border border-line bg-white p-5">
                {isFlagged(releasing.claimant.id) && (
                  <div className="mb-3 rounded-xl bg-danger-50 px-3 py-2 text-xs font-medium text-danger-600">⚠ This claimant is flagged as a false claimant.</div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Release {releasing.claim.id}</p>
                  <StatusBadge status={releasing.item.status} />
                </div>
                <h2 className="mt-1 text-[17px] font-semibold text-ink">{releasing.item.name}</h2>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-300">
                    {releasing.item.photo && <img src={releasing.item.photo} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="text-[11px] text-muted">
                    <p>▦ {releasing.item.category} · {releasing.item.location}</p>
                    <p>📍 Reported by {users.find((u) => u.id === releasing.item.reportedBy)?.name || 'Unknown'}</p>
                    <p>▦ Held since {formatDateTime(releasing.item.createdAt)}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-ok-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-ok-600">Claimant</p>
                  <p className="text-sm font-semibold text-ink">{releasing.claimant.name}</p>
                  <p className="text-xs text-muted">{releasing.claimant.studentId} · {releasing.claimant.course} · {releasing.claimant.contact} · {releasing.claimant.email}</p>
                  <p className="mt-1 text-xs text-muted">Proof: {releasing.claim.proof}</p>
                </div>
                <button onClick={() => setReleasing(releasing)} className="mt-4 w-full rounded-[10px] bg-warn-600 py-3 text-[12px] font-bold text-white">🛡 Confirm handover</button>
              </div>
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-[13px] text-muted">
                Select a ready release on the left to verify and complete the handover.
              </div>
            )}
          </div>
        </div>
      )}

      {releasing && (
        <Modal open onClose={() => setReleasing(null)} title="Record release">
          <ReleaseConfirm releasing={releasing} onClose={() => setReleasing(null)} onDone={() => setReleasing(null)} />
        </Modal>
      )}
    </div>
  )
}

function ReleaseConfirm({ releasing, onClose, onDone }) {
  const { user } = useAuth()
  const { releaseClaim } = useData()
  const { push } = useToast()
  const [receivedBy, setReceivedBy] = useState('')
  const [checks, setChecks] = useState({ idVerified: false, claimVerified: false, itemMatches: false })
  const allChecked = checks.idVerified && checks.claimVerified && checks.itemMatches

  return (
    <div className="space-y-4 text-sm text-muted">
      <p>Confirm that <strong className="text-ink">{releasing.claimant.name}</strong> picked up <strong className="text-ink">{releasing.item.name}</strong> in person.</p>
      <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
        <label className="flex items-center gap-2"><input type="checkbox" checked={checks.idVerified} onChange={(e) => setChecks((c) => ({ ...c, idVerified: e.target.checked }))} /> Student ID verified</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={checks.claimVerified} onChange={(e) => setChecks((c) => ({ ...c, claimVerified: e.target.checked }))} /> Claim approved & reference matches ({releasing.claim.id})</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={checks.itemMatches} onChange={(e) => setChecks((c) => ({ ...c, itemMatches: e.target.checked }))} /> Item matches the report ({releasing.item.ref || releasing.item.name})</label>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Received by (name / student ID)</span>
        <input value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} placeholder={releasing.claimant.studentId} className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none" />
      </label>
      <p className="text-[11px] text-muted">Released by: {user?.name}</p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="rounded-xl px-4 py-2 font-semibold text-muted hover:bg-slate-100">Cancel</button>
        <button
          disabled={!allChecked}
          onClick={() => {
            releaseClaim(releasing.claim.id, user?.id, { receivedBy: receivedBy.trim() || releasing.claimant.name, checks })
            push(`${releasing.claimant.name} recorded as claimant. Item returned.`, 'success')
            onDone()
          }}
          className={`rounded-xl px-4 py-2 font-semibold text-white ${allChecked ? 'bg-primary-600 hover:bg-primary-700' : 'bg-slate-300'}`}
        >
          📦 Confirm hand over
        </button>
      </div>
    </div>
  )
}
