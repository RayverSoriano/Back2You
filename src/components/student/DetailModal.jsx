import { useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, PROOF_TYPES } from '../../utils/helpers'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../common/ItemCard'
import Modal from '../common/Modal'
import StatusBadge from '../common/StatusBadge'

function ListingReportForm({ onSubmit }) {
  const [reason, setReason] = useState('Fake item')
  const [notes, setNotes] = useState('')
  return (
    <form
      className="space-y-2 rounded-xl border border-danger-50 bg-danger-50/50 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(reason, notes.trim())
      }}
    >
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-xs"
      >
        {['Fake item', 'Wrong information', 'Duplicate', 'Inappropriate', 'Possible scam'].map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        placeholder="Optional details"
        className="w-full rounded-lg border border-line px-3 py-2 text-xs outline-none"
      />
      <button type="submit" className="rounded-lg bg-danger-600 px-3 py-1.5 text-[11px] font-bold text-white">
        Send report
      </button>
    </form>
  )
}

export default function DetailModal({ item, onClose }) {
  const { user } = useAuth()
  const { claims, addClaim, isFlagged, addListingReport } = useData()
  const { push } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [proof, setProof] = useState('')
  const [proofType, setProofType] = useState('Unique description')
  const [message, setMessage] = useState('')
  const [showReport, setShowReport] = useState(false)

  const photo = photoForItem(item)
  const Icon = categoryIcon(item.category)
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
    onClose()
  }

  return (
    <Modal open onClose={onClose} title={item.name}>
      <div className="space-y-3">
        <div className="relative h-32 w-full overflow-hidden rounded-xl bg-gradient-to-br from-primary-50 via-white to-primary-100 sm:h-36">
          <Icon className="absolute inset-0 m-auto h-10 w-10 text-primary-200" />
          {photo && (
            <img
              src={photo}
              alt={item.name}
              onError={hideOnError}
              className="relative h-full w-full object-contain p-2"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ring-1 ring-inset ${
              item.type === 'found'
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-sky-50 text-sky-700 ring-sky-200'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${item.type === 'found' ? 'bg-emerald-500' : 'bg-sky-500'}`} />
            {item.type === 'found' ? 'Found' : 'Lost'}
          </span>
          <StatusBadge status={item.status} />
          <span className="rounded-full bg-primary-50 px-2.5 py-1 text-[10.5px] font-semibold text-primary-600">
            {item.category}
          </span>
        </div>

        <div className="space-y-1.5 text-[12px] text-muted">
          <p className="flex items-center gap-2">
            <MapPin size={13} className="shrink-0" />
            <span className="truncate">{item.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar size={13} className="shrink-0" />
            {formatDateTime(item.createdAt)}
          </p>
          {item.ref && <p className="text-[11px] font-semibold text-muted">Ref: {item.ref}</p>}
        </div>

        <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-muted">
          {item.description}
        </p>

        {item.type === 'found' && (
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck size={13} className="text-primary-500" /> Some identifying details are withheld for
            verification.
          </p>
        )}

        <button
          type="button"
          onClick={() => setShowReport(!showReport)}
          className="text-[11px] font-semibold text-danger-600 hover:underline"
        >
          Report this listing
        </button>

        {showReport && (
          <ListingReportForm
            onSubmit={(reason, notes) => {
              addListingReport({ itemId: item.id, reason, notes })
              push('Thanks — the admin team will review this listing.', 'success')
              setShowReport(false)
            }}
          />
        )}

        {item.type === 'found' && (
          <div className="border-t border-line pt-3">
            {myClaim?.status === 'pending' && (
              <div className="flex items-center gap-2 rounded-xl bg-warn-50 px-4 py-3 text-[12.5px] font-medium text-warn-600">
                <Clock size={16} /> You claimed this item. Awaiting admin approval.
              </div>
            )}
            {myClaim?.status === 'approved' && (
              <div className="flex items-center gap-2 rounded-xl bg-ok-50 px-4 py-3 text-[12.5px] font-medium text-ok-600">
                <CheckCircle2 size={16} /> Your claim was approved. Pick it up at the admin office.
              </div>
            )}
            {myClaim?.status === 'rejected' && (
              <div className="flex items-center gap-2 rounded-xl bg-danger-50 px-4 py-3 text-[12.5px] font-medium text-danger-600">
                <XCircle size={16} /> Your claim was rejected.
              </div>
            )}
            {myClaim?.status === 'returned' && (
              <div className="flex items-center gap-2 rounded-xl bg-primary-50 px-4 py-3 text-[12.5px] font-medium text-primary-600">
                <CheckCircle2 size={16} /> This item was returned to you.
              </div>
            )}
            {myClaim?.status === 'needs-evidence' && (
              <div className="rounded-xl bg-fuchsia-50 px-4 py-3 text-[12.5px] font-medium text-fuchsia-700">
                The admin needs more proof of ownership. {myClaim.notes} — go to <b>My Items</b> to add evidence.
              </div>
            )}

            {claimable &&
              (showForm ? (
                <form onSubmit={submitClaim} className="space-y-3">
                  {isFlagged(user.id) && (
                    <div className="flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2 text-[11.5px] font-medium text-danger-600">
                      <ShieldAlert size={15} className="mt-0.5 shrink-0" />
                      You have been flagged as a false claimant. Your claim will be reviewed carefully.
                    </div>
                  )}
                  <label className="block">
                    <span className="text-[12px] font-semibold text-ink">Type of proof</span>
                    <select
                      value={proofType}
                      onChange={(e) => setProofType(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12.5px] outline-none focus:border-primary-400"
                    >
                      {PROOF_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-ink">
                      Proof (how do you prove it&apos;s yours?)
                    </span>
                    <textarea
                      value={proof}
                      onChange={(e) => setProof(e.target.value)}
                      rows={3}
                      placeholder="Describe something only you would know — engraving, stickers, contents, etc."
                      className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-[12.5px] outline-none focus:border-primary-400"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-semibold text-ink">Message (optional)</span>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={2}
                      placeholder="When & where did you lose it?"
                      className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-[12.5px] outline-none focus:border-primary-400"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-[12.5px] font-semibold text-white hover:bg-primary-700"
                    >
                      <Send size={14} /> Submit claim
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="rounded-xl px-4 py-2.5 text-[12.5px] font-semibold text-muted hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="w-full rounded-xl bg-primary-600 px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm hover:bg-primary-700"
                >
                  This is mine — claim it
                </button>
              ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
