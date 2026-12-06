import { useMemo, useState } from 'react'
import {
  Search,
  MapPin,
  CalendarDays,
  ShieldAlert,
  CheckCircle2,
  Send,
  XCircle,
  Clock,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, formatDateTime, timeAgo, photoForViewer } from '../../utils/helpers'
import ItemCard, { categoryIcon } from '../common/ItemCard'
import Modal from '../common/Modal'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import { TextArea } from '../common/Field'

export default function Browse() {
  const { user } = useAuth()
  const { items, claims, addClaim, isFlagged, users } = useData()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('all')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState(null)

  const visible = useMemo(() => {
    return items
      .filter((i) => !['rejected', 'archived'].includes(i.status))
      .filter((i) => (type === 'all' ? true : i.type === type))
      .filter((i) => (category === 'all' ? true : i.category === category))
      .filter((i) => (status === 'all' ? true : i.status === status))
      .filter((i) => {
        if (!keyword.trim()) return true
        const k = keyword.toLowerCase()
        return [i.name, i.description, i.location, i.category]
          .join(' ')
          .toLowerCase()
          .includes(k)
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [items, keyword, type, category, status])

  const select = (item) => {
    setSelected(item)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Browse items</h1>
        <p className="text-sm text-slate-500">
          Find a lost item or check what&apos;s been found around campus.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search name, description, locationâ€¦"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-100"
          />
        </div>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
          Type
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-500"
          >
            <option value="all">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-500"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-primary-500"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="matched">Matched</option>
            <option value="claimed">Claimed</option>
            <option value="returned">Returned</option>
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No matching items" hint="Try changing your filters or search keyword." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <ItemCard key={item.id} item={item} onSelect={select} />
          ))}
        </div>
      )}

      {selected && (
        <ItemDetailModal
          item={selected}
          claims={claims}
          users={users}
          me={user}
          isFlagged={isFlagged}
          onClaim={addClaim}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function ItemDetailModal({ item, claims, users, me, isFlagged, onClaim, onClose }) {
  const { push } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [proof, setProof] = useState('')
  const [message, setMessage] = useState('')
  const Icon = categoryIcon(item.category)

  const myClaim = useMemo(
    () => claims.find((c) => c.itemId === item.id && c.claimantId === me?.id),
    [claims, item.id, me],
  )
  const flagOf = (uid) => users.find((u) => u.id === uid)
  const pill =
    item.type === 'lost'
      ? item.status === 'claimed'
        ? { label: 'CLAIMED', cls: 'bg-teal-500' }
        : { label: 'LOST', cls: 'bg-red-500' }
      : { label: 'FOUND', cls: 'bg-emerald-500' }
  const claimable =
    item.type === 'found' &&
    item.status === 'pending' &&
    item.reportedBy !== me?.id &&
    myClaim?.status !== 'pending' &&
    myClaim?.status !== 'approved' &&
    myClaim?.status !== 'returned'

  function submitClaim(e) {
    e.preventDefault()
    if (!proof.trim()) {
      push('Please describe your proof.', 'error')
      return
    }
    onClaim({ itemId: item.id, proof: proof.trim(), message: message.trim() })
    push('Claim submitted for review.', 'success')
    setShowForm(false)
    setProof('')
    setMessage('')
    onClose()
  }

  return (
    <Modal open onClose={onClose} title={item.name} wide>
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="h-56 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-64">
            {photoForViewer(item, 'student') ? (
              <img src={photoForViewer(item, 'student')} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-50 to-blue-100">
                <Icon className="h-16 w-16 text-primary-300" />
                {item.status === 'returned' && (
                  <span className="text-[11px] font-semibold text-slate-400">
                    Photo hidden after return
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-white ${pill.cls}`}
              >
                {pill.label}
              </span>
              <StatusBadge status={item.status} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
            <p className="text-xs font-medium text-slate-500">{item.category}</p>
            <div className="flex items-center gap-1.5 text-slate-600">
              <MapPin size={14} /> {item.location}
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <CalendarDays size={14} /> Reported: {formatDateTime(item.createdAt)}
            </div>
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-slate-600">{item.description}</p>
            <p className="text-[11px] text-slate-400">
              Posted {timeAgo(item.createdAt)} Â· Reported by{' '}
              {flagOf(item.reportedBy)?.name || 'Unknown'}
            </p>
          </div>
        </div>

        {item.type === 'found' && (
          <div className="border-t border-slate-100 pt-4">
            {myClaim?.status === 'pending' && (
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
                <Clock size={16} /> You claimed this item. Awaiting admin approval.
              </div>
            )}
            {myClaim?.status === 'approved' && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                <CheckCircle2 size={16} /> Your claim was approved. Pick it up at the admin office.
              </div>
            )}
            {myClaim?.status === 'rejected' && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                <XCircle size={16} /> Your claim was rejected.
              </div>
            )}
            {myClaim?.status === 'returned' && (
              <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
                <CheckCircle2 size={16} /> This item was returned to you.
              </div>
            )}
            {claimable &&
              (showForm ? (
                <form onSubmit={submitClaim} className="space-y-3">
                  {isFlagged(me.id) && (
                    <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      <ShieldAlert size={15} className="mt-0.5 shrink-0" />
                      You have been flagged as a false claimant. Your claim will be reviewed
                      carefully.
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Proof (how do you prove it&apos;s yours?)
                    </label>
                    <TextArea
                      value={proof}
                      onChange={(e) => setProof(e.target.value)}
                      placeholder="Describe something only you would know â€” engraving, stickers, contents, etc."
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Message (optional)
                    </label>
                    <TextArea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="When & where did you lose it?"
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
                    >
                      <Send size={14} /> Submit claim
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="w-full rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-primary-700"
                >
                  {item.reportedBy === me?.id ? 'You reported this' : 'This is mine â€” claim it'}
                </button>
              ))
            }
          </div>
        )}
      </div>
    </Modal>
  )
}
