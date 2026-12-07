import { useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FilterX,
  Info,
  MapPin,
  Search,
  Tag,
  XCircle,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, PROOF_TYPES } from '../../utils/helpers'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../../components/common/ItemCard'
import Modal from '../../components/common/Modal'
import PageHero from '../../components/student/PageHero'
import DetailModal from '../../components/student/DetailModal'

const STATUS_COPY = {
  pending: {
    title: 'Pending Review',
    body: 'Your report is under review by the staff.',
    tone: 'bg-primary-50 text-primary-700',
    icon: Info,
  },
  approved: {
    title: 'Approved',
    body: 'Your report is now visible to the campus.',
    tone: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  available: {
    title: 'Item Found',
    body: 'This item has been claimed.',
    tone: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  matched: {
    title: 'Item Found',
    body: 'A possible match was confirmed.',
    tone: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  'claim-submitted': {
    title: 'Claim in Review',
    body: 'A student submitted an ownership claim.',
    tone: 'bg-primary-50 text-primary-700',
    icon: Info,
  },
  'claim-approved': {
    title: 'Item Found',
    body: 'This item has been claimed.',
    tone: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  returned: {
    title: 'Returned',
    body: 'This item has been returned to its owner.',
    tone: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  rejected: {
    title: 'Rejected',
    body: 'Your report was not approved.',
    tone: 'bg-danger-50 text-danger-600',
    icon: XCircle,
  },
  'needs-evidence': {
    title: 'Needs Evidence',
    body: 'The admin requested more proof of ownership.',
    tone: 'bg-fuchsia-50 text-fuchsia-700',
    icon: Clock,
  },
}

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
          <span className="text-[11.5px] font-semibold text-ink">Type of proof</span>
          <select
            value={proofType}
            onChange={(e) => setProofType(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[12px] outline-none"
          >
            {PROOF_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Your ownership proof *</span>
          <textarea
            rows={4}
            value={proof}
            onChange={(e) => setProof(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-[12px] outline-none"
            required
          />
        </label>
        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Message (optional)</span>
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-[12px] outline-none"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-[12px] font-semibold text-muted hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-primary-700">
            Submit evidence
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function MyItems() {
  const { user } = useAuth()
  const { items, claims, cancelPendingClaim, resubmitEvidence, deleteItem } = useData()
  const { push } = useToast()

  const [tab, setTab] = useState('reports')
  const [query, setQuery] = useState('')
  const [time, setTime] = useState('all')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)

  const myReports = useMemo(() => items.filter((i) => i.reportedBy === user?.id), [items, user])
  const myClaims = useMemo(
    () =>
      claims
        .filter((c) => c.claimantId === user?.id && c.status !== 'cancelled')
        .map((c) => ({ ...c, item: items.find((i) => i.id === c.itemId) }))
        .filter((c) => c.item),
    [claims, items, user],
  )

  const rows = useMemo(() => {
    const source =
      tab === 'reports'
        ? myReports.map((r) => ({
            key: `r-${r.id}`,
            item: r,
            status: r.status,
            at: r.createdAt,
            claimed: false,
            claim: null,
          }))
        : myClaims.map((c) => ({
            key: `c-${c.id}`,
            item: c.item,
            status: c.status,
            at: c.claimedAt,
            claimed: true,
            claim: c,
          }))

    return source
      .filter((r) => (status === 'all' ? true : r.status === status))
      .filter((r) => {
        if (!query.trim()) return true
        const k = query.toLowerCase()
        return [r.item.name, r.item.location, r.item.category, r.item.description].join(' ').toLowerCase().includes(k)
      })
      .sort((a, b) =>
        time === 'oldest' ? new Date(a.at) - new Date(b.at) : new Date(b.at) - new Date(a.at),
      )
  }, [tab, myReports, myClaims, query, status, time])

  const hasFilters = query || time !== 'all' || status !== 'all'

  function cancelClaim(id) {
    cancelPendingClaim(id)
    push('Claim cancelled.', 'success')
  }

  function removeReport(item) {
    if (!window.confirm(`Delete your report for “${item.name}”?`)) return
    deleteItem(item.id)
    push('Report deleted.', 'success')
  }

  return (
    <div className="space-y-4">
      <PageHero size="sm" title="My Items" subtitle="Track your reported items and their status." />

      <div className="scrollbar-none flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setTab('reports')
            setStatus('all')
          }}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[11.5px] font-semibold transition ${
            tab === 'reports'
              ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
              : 'border border-line bg-white text-slate-500 hover:text-ink'
          }`}
        >
          <CalendarDays size={13} /> My Reports ({myReports.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('claims')
            setStatus('all')
          }}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[11.5px] font-semibold transition ${
            tab === 'claims'
              ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
              : 'border border-line bg-white text-slate-500 hover:text-ink'
          }`}
        >
          <Search size={13} /> My Found Items ({myClaims.length})
        </button>
      </div>

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <label className="flex h-[38px] min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5">
          <Search size={15} className="shrink-0 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your items..."
            className="w-full min-w-0 bg-transparent text-[12px] text-ink outline-none placeholder:text-slate-400"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative inline-flex h-[38px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[11.5px] font-medium text-ink">
            <CalendarDays size={13} className="shrink-0 text-primary-500" />
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Filter by time"
              className="h-full cursor-pointer appearance-none bg-transparent pr-1 outline-none"
            >
              <option value="all">All Time</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </label>

          <label className="relative inline-flex h-[38px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[11.5px] font-medium text-ink">
            <Info size={13} className="shrink-0 text-primary-500" />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="h-full cursor-pointer appearance-none bg-transparent pr-1 outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="available">Available</option>
              <option value="matched">Matched</option>
              <option value="claim-submitted">Claim submitted</option>
              <option value="claim-approved">Claim approved</option>
              <option value="returned">Returned</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setTime('all')
                setStatus('all')
              }}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50 px-3 text-[11.5px] font-semibold text-primary-600 transition"
            >
              <FilterX size={13} /> Clear Filters
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <Search className="h-9 w-9 text-slate-300" />
            <p className="text-[13px] font-semibold text-ink">
              {tab === 'reports' ? 'No reports yet' : 'No claimed items yet'}
            </p>
            <p className="max-w-sm text-[11px] text-muted">
              {tab === 'reports'
                ? 'Report a found or lost item and it will show up here.'
                : 'Find a found item in Browse and claim it — your claims appear here.'}
            </p>
          </div>
        ) : (
          rows.map(({ key, item, status: rowStatus, at, claimed, claim }) => {
            const photo = photoForItem(item)
            const Icon = categoryIcon(item.category)
            const copy = STATUS_COPY[rowStatus] || STATUS_COPY.pending
            const StatusIcon = copy.icon
            const found = item.type === 'found'
            const canCancel = claimed && ['pending', 'needs-evidence'].includes(rowStatus)
            const canDelete = !claimed && rowStatus === 'pending'

            return (
              <article
                key={key}
                className="relative flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 soft-card sm:flex-row"
              >
                <div className="relative h-[84px] w-full shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary-50 to-primary-100 sm:h-[84px] sm:w-[104px]">
                  <Icon className="absolute inset-0 m-auto h-6 w-6 text-primary-300" />
                  {photo && (
                    <img
                      src={photo}
                      alt={item.name}
                      onError={hideOnError}
                      className="relative h-full w-full object-cover"
                    />
                  )}
                  <span
                    className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset ${
                      found
                        ? 'bg-emerald-50/95 text-emerald-700 ring-emerald-200'
                        : 'bg-sky-50/95 text-sky-700 ring-sky-200'
                    }`}
                  >
                    <span className={`h-1 w-1 rounded-full ${found ? 'bg-emerald-500' : 'bg-sky-500'}`} />
                    {found ? 'Found' : 'Lost'}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[13.5px] font-bold tracking-[-0.01em] text-ink">{item.name}</h3>
                  <div className="mt-1 space-y-0.5 text-[10.5px] text-muted">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays size={11} className="shrink-0" />
                      {claimed ? 'Claimed on' : 'Reported on'}: {formatDateTime(at)}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin size={11} className="shrink-0" />
                      Location: <span className="truncate text-ink/80">{item.location}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Tag size={11} className="shrink-0" />
                      Category: <span className="text-ink/80">{item.category}</span>
                    </p>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[10px] text-muted/90">{item.description}</p>
                </div>

                <div className="flex shrink-0 flex-col items-stretch justify-between gap-1.5 sm:w-[188px]">
                  <div className={`flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 ${copy.tone}`}>
                    <StatusIcon size={12} className="mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold leading-tight">{copy.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug opacity-80">{copy.body}</p>
                    </div>
                  </div>

                  {rowStatus === 'needs-evidence' && claim && (
                    <button
                      type="button"
                      onClick={() => setEditing(claim)}
                      className="rounded-md bg-fuchsia-600 px-2 py-1 text-[9.5px] font-bold text-white"
                    >
                      + Add evidence
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1.5 text-[10px] font-semibold text-ink transition hover:border-primary-300 hover:text-primary-600"
                  >
                    View Details <span aria-hidden="true">→</span>
                  </button>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => cancelClaim(claim.id)}
                      className="text-center text-[9.5px] font-semibold text-danger-600 transition hover:underline"
                    >
                      Cancel claim
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => removeReport(item)}
                      className="text-center text-[9.5px] font-semibold text-danger-600 transition hover:underline"
                    >
                      Delete report
                    </button>
                  )}
                </div>
              </article>
            )
          })
        )}
      </div>

      <p className="text-center text-[10.5px] text-muted">
        Items are reviewed within one business day.
      </p>

      {selected && <DetailModal item={selected} onClose={() => setSelected(null)} />}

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
    </div>
  )
}
