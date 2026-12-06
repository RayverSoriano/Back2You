import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Calendar, ArrowRight, ShieldAlert, CheckCircle2, Clock, XCircle, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, formatDateTime, timeAgo, photoForViewer, PROOF_TYPES } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import EmptyState from '../../components/common/EmptyState'

export default function Browse() {
  const { items } = useData()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState(null)

  const visible = useMemo(
    () =>
      items
        .filter((i) => !['rejected', 'archived', 'unclaimed', 'returned'].includes(i.status))
        .filter((i) => (i.type === 'found' ? i.itemReceived !== false : true))
        .filter((i) => i.status !== 'pending')
        .filter((i) => (type === 'all' ? true : i.type === type))
        .filter((i) => (category === 'all' ? true : i.category === category))
        .filter((i) => (status === 'all' ? true : i.status === status))
        .filter((i) => {
          if (!keyword.trim()) return true
          const k = keyword.toLowerCase()
          return [i.name, i.description, i.location, i.category].join(' ').toLowerCase().includes(k)
        })
        .sort((a, b) =>
          sort === 'oldest'
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt),
        ),
    [items, keyword, type, category, status, sort],
  )

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Campus Lost &amp; Found</p>
          <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Find what went missing</h1>
          <p className="mt-1.5 text-[14px] text-muted">Search verified campus reports. Found items are held securely until ownership is confirmed.</p>
        </div>
        <Link to="/app/student/report" className="flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-primary-600 px-3.5 py-2.5 text-[12px] font-bold text-white">
          + Report an item
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-[10px] bg-primary-50 px-4 py-3 text-[12px] text-primary-800">
        <span>🛡</span>
        <p className="min-w-0 flex-1">For your privacy, identifying details may be withheld from public listings. Campus Safety reviews every claim.</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
        <label className="col-span-2 flex h-[42px] min-w-0 items-center gap-2.5 rounded-[10px] border border-line bg-white px-3.5 sm:min-w-[200px] sm:flex-1">
          <Search size={16} className="shrink-0 text-[#93A0AD]" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full min-w-0 bg-transparent text-[14px] outline-none placeholder:text-[#93A0AD]"
            placeholder="Search items, locations or descriptions"
          />
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="h-[42px] w-full min-w-0 rounded-[10px] border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none sm:w-auto"
        >
          <option value="all">Lost &amp; found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-[42px] w-full min-w-0 rounded-[10px] border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none sm:w-auto"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="col-span-2 h-[42px] w-full min-w-0 rounded-[10px] border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none sm:col-span-1 sm:w-auto"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="matched">Matched</option>
          <option value="claimed">Claimed</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      <div className="mt-6 flex flex-col gap-2 text-[14px] sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold text-ink">{visible.length} active report{visible.length === 1 ? '' : 's'}</p>
        <label className="flex items-center gap-2 text-[12px] text-muted">
          <span>Sort:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[12px] font-semibold text-ink outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No matching items" hint="Try changing your filters or search keyword." />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {visible.map((it) => (
            <div key={it.id} className="overflow-hidden rounded-[14px] border border-line bg-white">
              <div className="relative h-[96px] bg-gradient-to-br from-slate-200 to-slate-300 sm:h-[124px]">
                {photoForViewer(it, 'student') && (
                  <img src={photoForViewer(it, 'student')} alt={it.name} className="h-full w-full object-cover" />
                )}
                <span className={`absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px] ${it.type === 'found' ? 'bg-ok-50 text-ok-600' : 'bg-warn-50 text-warn-600'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${it.type === 'found' ? 'bg-ok-600' : 'bg-warn-600'}`} /> {it.type === 'found' ? 'Found' : 'Lost'}
                </span>
              </div>
              <div className="flex flex-col gap-2 p-3 sm:gap-2.5 sm:p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 text-[14px] font-semibold text-ink sm:text-[16px]">{it.name}</h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-muted sm:py-1 sm:text-[11px]">{it.category}</span>
                </div>
                <div className="flex flex-col gap-1 text-[11px] text-muted sm:gap-1.5">
                  <span className="flex items-center gap-1.5"><MapPin size={12} className="shrink-0" /> <span className="truncate">{it.location}</span></span>
                  <span className="flex items-center gap-1.5"><Calendar size={12} className="shrink-0" /> {timeAgo(it.createdAt)}</span>
                  {it.ref && <span className="font-bold text-muted">{it.ref}</span>}
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <StatusBadge status={it.status} />
                  <button
                    type="button"
                    onClick={() => setSelected(it)}
                    className="flex shrink-0 items-center gap-1 text-[12px] font-bold text-primary-600"
                  >
                    View details <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && <ItemDetailModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function ListingReportForm({ onSubmit }) {
  const [reason, setReason] = useState('Fake item')
  const [notes, setNotes] = useState('')
  return (
    <form
      className="space-y-2 rounded-xl border border-danger-50 bg-danger-50/40 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(reason, notes.trim())
      }}
    >
      <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-line bg-white px-3 py-2 text-xs">
        {['Fake item', 'Wrong information', 'Duplicate', 'Inappropriate', 'Possible scam'].map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Optional details" className="w-full rounded-lg border border-line px-3 py-2 text-xs" />
      <button type="submit" className="rounded-lg bg-danger-600 px-3 py-1.5 text-[11px] font-bold text-white">Send report</button>
    </form>
  )
}

function ItemDetailModal({ item, onClose }) {
  const { user } = useAuth()
  const { claims, addClaim, isFlagged, addListingReport } = useData()
  const { push } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [proof, setProof] = useState('')
  const [proofType, setProofType] = useState('Unique description')
  const [message, setMessage] = useState('')
  const [showReport, setShowReport] = useState(false)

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
    <Modal open onClose={onClose} title={item.name} wide>
      <div className="space-y-2 sm:space-y-3">
        <div className="flex gap-3 sm:gap-4">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 sm:h-44 sm:w-52">
            {photoForViewer(item, 'student') ? (
              <img src={photoForViewer(item, 'student')} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-black text-white/70 sm:text-4xl">
                {item.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1 text-[12px] sm:space-y-2 sm:text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white sm:px-2.5 sm:text-[11px] ${item.type === 'found' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                {item.type}
              </span>
              <StatusBadge status={item.status} />
            </div>
            <h3 className="text-[14px] font-bold leading-snug text-ink sm:text-base">{item.name}</h3>
            <p className="text-[11px] font-medium text-muted">{item.category}</p>
            <div className="flex items-center gap-1.5 text-muted"><MapPin size={12} /> <span className="truncate">{item.location}</span></div>
            <div className="flex items-center gap-1.5 text-muted"><Calendar size={12} /> <span className="truncate">{formatDateTime(item.createdAt)}</span></div>
            {item.ref && <p className="text-[10px] font-bold text-muted sm:text-[11px]">Ref: {item.ref}</p>}
          </div>
        </div>
        <p className="rounded-lg bg-slate-50 px-2.5 py-2 text-[12px] leading-relaxed text-muted sm:px-3 sm:text-sm">{item.description}</p>
            {item.type === 'found' && (
              <p className="text-[11px] text-muted">🔒 Some identifying details are withheld for verification.</p>
            )}
            <button
              type="button"
              onClick={() => setShowReport(!showReport)}
              className="text-[11px] font-bold text-danger-600 hover:underline"
            >
              🚩 Report this listing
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
          <div className="border-t border-slate-100 pt-4">
            {myClaim?.status === 'pending' && (
              <div className="flex items-center gap-2 rounded-xl bg-warn-50 px-4 py-3 text-sm font-medium text-warn-600"><Clock size={16} /> You claimed this item. Awaiting admin approval.</div>
            )}
            {myClaim?.status === 'approved' && (
              <div className="flex items-center gap-2 rounded-xl bg-ok-50 px-4 py-3 text-sm font-medium text-ok-600"><CheckCircle2 size={16} /> Your claim was approved. Pick it up at the admin office.</div>
            )}
            {myClaim?.status === 'rejected' && (
              <div className="flex items-center gap-2 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger-600"><XCircle size={16} /> Your claim was rejected.</div>
            )}
            {myClaim?.status === 'returned' && (
              <div className="flex items-center gap-2 rounded-xl bg-primary-50 px-4 py-3 text-sm font-medium text-primary-600"><CheckCircle2 size={16} /> This item was returned to you.</div>
            )}
            {myClaim?.status === 'needs-evidence' && (
              <div className="rounded-xl bg-fuchsia-50 px-4 py-3 text-sm font-medium text-fuchsia-700">
                ⚠ The admin needs more proof of ownership. {myClaim.notes} — go to <b>My items</b> to add evidence.
              </div>
            )}

            {claimable && (showForm ? (
              <form onSubmit={submitClaim} className="space-y-3">
                {isFlagged(user.id) && (
                  <div className="flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2 text-xs font-medium text-danger-600">
                    <ShieldAlert size={15} className="mt-0.5 shrink-0" />
                    You have been flagged as a false claimant. Your claim will be reviewed carefully.
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Type of proof</label>
                  <select
                    value={proofType}
                    onChange={(e) => setProofType(e.target.value)}
                    className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  >
                    {PROOF_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Proof (how do you prove it&apos;s yours?)</label>
                  <textarea
                    value={proof}
                    onChange={(e) => setProof(e.target.value)}
                    rows={3}
                    placeholder="Describe something only you would know — engraving, stickers, contents, etc."
                    className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Message (optional)</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    placeholder="When & where did you lose it?"
                    className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"><Send size={14} /> Submit claim</button>
                  <button type="button" onClick={() => setShowForm(false)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted hover:bg-slate-100">Cancel</button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-primary-700"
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
