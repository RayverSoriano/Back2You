import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo, photoForViewer, PROOF_TYPES } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'

function EvidenceModal({ claim, onClose, onSubmit }) {
  const [proof, setProof] = useState(claim.proof || '')
  const [proofType, setProofType] = useState(claim.proofType || 'Unique description')
  const [message, setMessage] = useState(claim.message || '')
  return (
    <Modal open onClose={onClose} title="Add more evidence">
      <form
        className="space-y-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault()
          if (!proof.trim()) return
          onSubmit(proof.trim(), proofType, message.trim())
        }}
      >
        <label className="block">
          <span className="text-[12px] font-semibold text-ink">Type of proof</span>
          <select value={proofType} onChange={(e) => setProofType(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line bg-white px-3 py-2.5 text-[12px] outline-none">
            {PROOF_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-[12px] font-semibold text-ink">Your ownership proof *</span>
          <textarea rows={4} value={proof} onChange={(e) => setProof(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[12px] outline-none" required />
        </label>
        <label className="block">
          <span className="text-[12px] font-semibold text-ink">Message (optional)</span>
          <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[12px] outline-none" />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 font-semibold text-muted hover:bg-slate-100">Cancel</button>
          <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 font-semibold text-white hover:bg-primary-700">Submit evidence</button>
        </div>
      </form>
    </Modal>
  )
}

export default function MyItems() {
  const { user } = useAuth()
  const { items, claims, users, cancelPendingClaim, resubmitEvidence } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState('reports')
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null)

  const myReports = useMemo(
    () => items.filter((i) => i.reportedBy === user?.id && i.status !== 'returned'),
    [items, user],
  )
  const myClaims = useMemo(
    () =>
      claims
        .filter((c) => c.claimantId === user?.id && c.status !== 'cancelled')
        .map((c) => ({ ...c, item: items.find((i) => i.id === c.itemId) }))
        .filter((c) => c.item),
    [claims, items, user],
  )

  const pendingClaims = myClaims.filter((c) => c.status === 'pending')
  const reunited = items.filter((i) => i.reportedBy === user?.id && i.status === 'returned').length

  function cancelClaim(id) {
    cancelPendingClaim(id)
    push('Claim cancelled.', 'success')
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Personal Workspace</p>
          <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">My items</h1>
          <p className="mt-1.5 text-[14px] text-muted">Track your reports and proof-of-ownership claims in one place.</p>
        </div>
        <button onClick={() => navigate('/app/student/report')} className="shrink-0 rounded-[10px] bg-primary-600 px-3.5 py-2.5 text-[12px] font-bold text-white">+ New report</button>
      </div>

      <div className="mt-6 flex gap-6 overflow-x-auto border-b border-line text-[13px]">
        <button
          onClick={() => setTab('reports')}
          className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-2 font-bold ${tab === 'reports' ? 'border-primary-600 text-primary-600' : 'border-transparent text-muted'}`}
        >
          My reports <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-[11px]">{myReports.length}</span>
        </button>
        <button
          onClick={() => setTab('claims')}
          className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-2 font-bold ${tab === 'claims' ? 'border-primary-600 text-primary-600' : 'border-transparent text-muted'}`}
        >
          My claims <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-[11px]">{myClaims.length}</span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ['Active reports', myReports.filter((r) => r.status !== 'returned' && r.status !== 'archived').length, '▦'],
          ['Pending claims', pendingClaims.length, '◷'],
          ['Items reunited', reunited, '🤝'],
        ].map(([l, v, i]) => (
          <div key={l} className="rounded-2xl border border-line bg-white p-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">{i}</span>
            <p className="mt-3 text-2xl font-extrabold text-ink">{v}</p>
            <p className="text-[11px] text-muted">{l}</p>
          </div>
        ))}
      </div>

      {tab === 'reports' && (
        <div className="mt-5 space-y-4">
          {myReports.length === 0 ? (
            <EmptyState title="No reports yet" hint="Report a found or lost item and it will show up here." />
          ) : (
            myReports.map((r) => (
              <div key={r.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-300">
                  {photoForViewer(r, 'student') && <img src={photoForViewer(r, 'student')} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-[15px] font-semibold text-ink">{r.name}</h3>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">📍 {r.location} · {r.category}<br />🕑 Reported {timeAgo(r.createdAt)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => setViewing(r)} className="rounded-lg border border-line px-3 py-1.5 text-[11px] font-bold text-ink">Edit report</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'claims' && (
        <div className="mt-5 space-y-4">
          {myClaims.length === 0 ? (
            <EmptyState title="No claims yet" hint="Find a found item and tap “This is mine” to claim it." />
          ) : (
            myClaims.map((c) => (
              <div key={c.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-300">
                  {photoForViewer(c.item, 'student') && <img src={photoForViewer(c.item, 'student')} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold text-ink">{c.item.name}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1 text-[11px] text-muted">Claimed {timeAgo(c.claimedAt)} · {c.item.location}{c.item.ref ? ` · ${c.item.ref}` : ''}</p>
                  {c.status === 'needs-evidence' && (
                    <p className="mt-1 rounded-lg bg-fuchsia-50 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-700">
                      ⚠ Admin requested more evidence: {c.notes || 'please add more proof.'}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setViewing(c.item)} className="rounded-lg border border-line px-3 py-1.5 text-[11px] font-bold text-ink">View item</button>
                  {c.status === 'needs-evidence' && (
                    <button onClick={() => setEditing(c)} className="rounded-lg bg-fuchsia-600 px-3 py-1.5 text-[11px] font-bold text-white">+ Add evidence</button>
                  )}
                  {(c.status === 'pending' || c.status === 'needs-evidence') && (
                    <button onClick={() => cancelClaim(c.id)} className="rounded-lg bg-danger-50 px-3 py-1.5 text-[11px] font-bold text-danger-600">✕ Cancel claim</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {editing && (
        <EvidenceModal
          claim={editing}
          onClose={() => setEditing(null)}
          onSubmit={(proof, proofType, message) => {
            resubmitEvidence(editing.id, proof, message, proofType)
            push('Evidence submitted. The admin will review again.', 'success')
            setEditing(null)
          }}
        />
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name}>
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={viewing.status} />
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase text-white ${viewing.type === 'lost' ? 'bg-red-500' : 'bg-emerald-500'}`}>{viewing.type}</span>
            </div>
            <p className="text-muted">{viewing.description}</p>
            <p className="text-xs text-muted">{viewing.location} · reported {formatDateTime(viewing.createdAt)}</p>
            {claims.filter((c) => c.itemId === viewing.id).length > 0 && (
              <div className="space-y-2 rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Claimants</p>
                {claims.filter((c) => c.itemId === viewing.id).map((c) => {
                  const who = users.find((u) => u.id === c.claimantId)
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 truncate text-ink">{who?.name || 'Unknown'}</span>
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
