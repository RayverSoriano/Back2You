import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Calendar, ShieldAlert, CheckCircle2, Clock, XCircle, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, photoForViewer, PROOF_TYPES } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'

export default function ItemDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { items, claims, addClaim, isFlagged } = useData()
  const { push } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [proof, setProof] = useState('')
  const [proofType, setProofType] = useState('Unique description')
  const [message, setMessage] = useState('')
  const [showReport, setShowReport] = useState(false)
  const [editEvidence, setEditEvidence] = useState(false)
  const { addListingReport, resubmitEvidence } = useData()

  const item = items.find((i) => String(i.id) === String(id))
  if (!item) {
    return (
      <div className="mx-auto max-w-lg pt-10">
        <EmptyState title="Item not found" hint="It may have been removed or returned." />
        <div className="mt-4 text-center">
          <Link to="/app/student/browse" className="text-[13px] font-bold text-primary-600">← Back to browse</Link>
        </div>
      </div>
    )
  }

  const myClaim = claims.find((c) => c.itemId === item.id && c.claimantId === user?.id)
  const claimable =
    item.type === 'found' &&
    item.itemReceived !== false &&
    ['available', 'matched', 'claim-submitted'].includes(item.status) &&
    item.reportedBy !== user?.id &&
    !['pending', 'approved', 'returned', 'needs-evidence'].includes(myClaim?.status)

  function submitClaim(e) {
    e.preventDefault()
    if (!proof.trim()) return push('Please describe your proof.', 'error')
    addClaim({ itemId: item.id, proof: proof.trim(), proofType, message: message.trim() })
    push('Claim submitted for review.', 'success')
    setShowForm(false)
  }

  return (
    <div>
      <Link to="/app/student/browse" className="text-[12px] font-bold text-primary-600">← Browse found items <span className="text-muted">/ {item.name}</span></Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="h-[220px] overflow-hidden rounded-2xl bg-gradient-to-br from-slate-300 to-slate-400 sm:h-[300px]">
            {photoForViewer(item, 'student') ? (
              <img src={photoForViewer(item, 'student')} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-5xl font-black text-white/70">{item.name.charAt(0).toUpperCase()}</div>
            )}
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white ${item.type === 'found' ? 'bg-emerald-500' : 'bg-red-500'}`}>● {item.type}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-muted">{item.category}</span>
              <span className="sm:ml-auto"><StatusBadge status={item.status} /></span>
            </div>
            <h1 className="mt-3 text-[22px] text-ink sm:text-[24px]">{item.name}</h1>
            <p className="mt-2 text-[13px] text-muted">{item.description}</p>
            <div className="mt-3 flex flex-col gap-1.5 text-[11px] text-muted sm:flex-row sm:flex-wrap sm:gap-5">
              <span className="flex items-center gap-1.5"><MapPin size={13} /> {item.location}</span>
              <span className="flex items-center gap-1.5"><Calendar size={13} /> Reported {formatDateTime(item.createdAt)}</span>
              {item.ref && <span className="font-bold">{item.ref}</span>}
              <span>Reported by a student</span>
            </div>
            {item.type === 'found' && (
              <p className="mt-2 text-[11px] text-muted">🔒 Some identifying details are withheld for verification.</p>
            )}
            <button type="button" onClick={() => setShowReport(!showReport)} className="mt-2 text-[11px] font-bold text-danger-600 hover:underline">
              🚩 Report this listing
            </button>
            {showReport && (
              <form
                className="mt-2 space-y-2 rounded-xl border border-danger-50 bg-danger-50/40 p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  addListingReport({ itemId: item.id, reason: 'Suspicious listing', notes: '' })
                  push('Thanks — the admin team will review this listing.', 'success')
                  setShowReport(false)
                }}
              >
                <p className="text-[11px] text-muted">Tap send to flag this listing for admin review.</p>
                <button type="submit" className="rounded-lg bg-danger-600 px-3 py-1.5 text-[11px] font-bold text-white">Send report</button>
              </form>
            )}

            {item.history?.length > 0 && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Activity history</p>
                <ul className="mt-2 space-y-1 text-[11px] text-muted">
                  {item.history.map((h, i) => (
                    <li key={i}>· {formatDateTime(h.at)} — {h.text}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-xl bg-ok-50 p-4 text-[12px] text-ok-600">
            ✓ <b>Secured by Campus Safety</b><br />If your claim is approved, pickup is available at Student Union 112. Bring your campus ID.
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-white p-5">
            <p className="text-[13px] font-bold text-ink">What happens next?</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[['1', 'Submit proof', 'Share details only the owner would know.'], ['2', 'Staff review', 'Campus Safety compares your proof.'], ['3', 'Collect safely', 'Show ID and sign at the release desk.']].map(([n, t, d]) => (
                <div key={n} className="rounded-xl bg-slate-50 p-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-primary-600">{n}</span>
                  <p className="mt-2 text-[12px] font-bold text-ink">{t}</p>
                  <p className="mt-1 text-[11px] text-muted">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Proof of ownership</p>
          <h2 className="mt-1 text-[18px] text-ink">Is this yours?</h2>

          {myClaim?.status === 'pending' && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-warn-50 px-4 py-3 text-sm font-medium text-warn-600"><Clock size={16} /> Awaiting admin approval.</div>
          )}
          {myClaim?.status === 'approved' && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-ok-50 px-4 py-3 text-sm font-medium text-ok-600"><CheckCircle2 size={16} /> Approved. Pick it up at the admin office.</div>
          )}
          {myClaim?.status === 'rejected' && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger-600"><XCircle size={16} /> Your claim was rejected.</div>
          )}
          {myClaim?.status === 'returned' && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-primary-50 px-4 py-3 text-sm font-medium text-primary-600"><CheckCircle2 size={16} /> This item was returned to you.</div>
          )}
          {myClaim?.status === 'needs-evidence' && (
            <div className="mt-3 rounded-xl bg-fuchsia-50 px-4 py-3 text-sm font-medium text-fuchsia-700">
              The admin needs more proof of ownership. {myClaim.notes}
              {!editEvidence && (
                <button onClick={() => setEditEvidence(true)} className="ml-2 font-bold underline">Resubmit evidence</button>
              )}
            </div>
          )}
          {myClaim?.status === 'needs-evidence' && editEvidence && (
            <form
              className="mt-3 space-y-2"
              onSubmit={(e) => {
                e.preventDefault()
                resubmitEvidence(myClaim.id, proof.trim() || myClaim.proof, message)
                push('Evidence resubmitted.', 'success')
                setEditEvidence(false)
                setProof('')
              }}
            >
              <textarea rows={3} value={proof} onChange={(e) => setProof(e.target.value)} placeholder="Add more ownership proof…" className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[12px] outline-none" />
              <button type="submit" className="rounded-[10px] bg-primary-600 px-4 py-2 text-[12px] font-bold text-white">Resubmit</button>
            </form>
          )}

          {item.type === 'lost' && (
            <p className="mt-3 text-[12px] text-muted">This is a lost report. If you found this item, hand it in at Campus Safety.</p>
          )}

          {claimable && (showForm ? (
            <form onSubmit={submitClaim} className="mt-4 space-y-3">
              {isFlagged(user.id) && (
                <div className="flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2 text-xs font-medium text-danger-600">
                  <ShieldAlert size={15} className="mt-0.5 shrink-0" /> You have been flagged as a false claimant.
                </div>
              )}
              <label className="block">
                <span className="text-[12px] font-semibold text-ink">Type of proof *</span>
                <select value={proofType} onChange={(e) => setProofType(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line bg-white px-3 py-2.5 text-[12px] outline-none">
                  {PROOF_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[12px] font-semibold text-ink">Describe one detail not visible here *</span>
                <textarea rows={3} value={proof} onChange={(e) => setProof(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[12px] outline-none placeholder:text-[#93A0AD]" placeholder="A sticker, mark, engraving, dent, or accessory…" required />
              </label>
              <label className="block">
                <span className="text-[12px] font-semibold text-ink">Supporting note</span>
                <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[12px] outline-none placeholder:text-[#93A0AD]" placeholder="When and where did you last have it?" />
              </label>
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-primary-600 py-3 text-[12px] font-bold text-white"><Send size={14} /> Submit ownership claim</button>
              <button type="button" onClick={() => setShowForm(false)} className="w-full text-center text-[12px] font-bold text-muted">Cancel</button>
            </form>
          ) : (
            <button onClick={() => setShowForm(true)} className="mt-4 w-full rounded-[10px] bg-primary-600 py-3 text-[12px] font-bold text-white">🛡 This is mine — claim it</button>
          ))}
          <p className="mt-2 text-center text-[10px] text-muted">Most claims are reviewed within one business day.</p>
        </div>
      </div>
    </div>
  )
}
