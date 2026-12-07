import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  FilterX,
  MapPin,
  Package,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, formatDate } from '../../utils/helpers'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../../components/common/ItemCard'
import Modal from '../../components/common/Modal'
import {
  Button,
  PageHeader,
  SearchField,
  SelectField,
  StatusPill,
  TypePill,
} from '../../components/admin/AdminUI'

const inputCls =
  'mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary-400'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'available', label: 'Available' },
  { value: 'matched', label: 'Matched' },
  { value: 'returned', label: 'Returned' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'unclaimed', label: 'Unclaimed' },
  { value: 'archived', label: 'Archived' },
]

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
]

function ItemForm({ editing, onClose, onSave }) {
  const [form, setForm] = useState({
    type: editing?.type || 'lost',
    name: editing?.name || '',
    category: editing?.category || '',
    location: editing?.location || '',
    description: editing?.description || '',
    date: editing?.date || new Date().toISOString().slice(0, 10),
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Modal open onClose={onClose} title={editing ? `Edit ${editing.name}` : 'Add item'} wide>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.name.trim() || !form.category || !form.location.trim()) return
          onSave(form)
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Item type</span>
            <select value={form.type} onChange={set('type')} className={inputCls} disabled={!!editing}>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Category *</span>
            <select value={form.category} onChange={set('category')} className={inputCls} required>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Item name *</span>
          <input value={form.name} onChange={set('name')} className={inputCls} placeholder="e.g. Black Backpack" required />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Location *</span>
          <input
            value={form.location}
            onChange={set('location')}
            className={inputCls}
            placeholder="e.g. Student Union · Atrium"
            required
          />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Description</span>
          <textarea value={form.description} onChange={set('description')} rows={3} className={inputCls} />
        </label>

        <label className="block sm:w-52">
          <span className="text-[11.5px] font-semibold text-ink">Date</span>
          <input type="date" value={form.date} onChange={set('date')} className={inputCls} />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{editing ? 'Save changes' : 'Create item'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function ManageItems() {
  const { items, addItem, approveItem, confirmItemReceived, rejectItem, markUnclaimed, updateItem, editItem, deleteItem } = useData()
  const { user } = useAuth()
  const { push } = useToast()
  const [params, setParams] = useSearchParams()

  const [query, setQuery] = useState(params.get('q') || '')
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [viewing, setViewing] = useState(null)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  const list = useMemo(
    () =>
      items
        .filter((i) => (type === 'all' ? true : i.type === type))
        .filter((i) => (status === 'all' ? true : i.status === status))
        .filter((i) => {
          if (!query.trim()) return true
          const k = query.toLowerCase()
          return [i.name, i.description, i.location, i.category, i.ref].join(' ').toLowerCase().includes(k)
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [items, type, status, query],
  )

  const hasFilters = query || status !== 'all' || type !== 'all'

  function create(form) {
    const created = addItem({
      ...form,
      reportedBy: user?.id,
      status: 'approved',
      photo: null,
      area: '',
      specific: '',
    })
    if (form.type === 'found') confirmItemReceived(created.id)
    push(`${form.type === 'found' ? 'Found item published as available.' : 'Lost report created.'}`, 'success')
    setAdding(false)
  }

  function contextualAction(item) {
    if (item.status === 'pending' && item.type === 'lost') {
      approveItem(item.id)
      push(`Approved “${item.name}”.`, 'success')
      setViewing(null)
      return
    }
    if (item.type === 'found' && !item.itemReceived) {
      confirmItemReceived(item.id)
      push(`“${item.name}” received & published.`, 'success')
      setViewing(null)
      return
    }
    setEditing(item)
    setViewing(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Items" subtitle="Review, publish and maintain every lost and found record.">
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add Item
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <SearchField
          value={query}
          onChange={(v) => {
            setQuery(v)
            setParams(v ? { q: v } : {})
          }}
          placeholder="Search item name, location or reference…"
        />
        <div className="flex flex-wrap items-center gap-2">
          <SelectField label="Filter by type" value={type} onChange={(e) => setType(e.target.value)} options={TYPE_OPTIONS} />
          <SelectField label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} options={STATUS_OPTIONS} />
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStatus('all')
                setType('all')
                setParams({})
              }}
              className="inline-flex h-[42px] items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[11.5px] font-semibold text-primary-600 transition hover:bg-primary-50"
            >
              <FilterX size={13} /> Clear
            </button>
          )}
        </div>
      </div>

      <p className="text-[11px] text-muted">
        <b className="text-ink">{list.length}</b> item{list.length === 1 ? '' : 's'} shown
      </p>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Package className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">No items match</p>
          <p className="text-[11px] text-muted">Try another status, type or keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((item) => {
            const photo = photoForItem(item)
            const Icon = categoryIcon(item.category)
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white soft-card transition hover:-translate-y-0.5 hover:border-primary-200"
              >
                <div className="relative h-[150px] overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100">
                  <Icon className="absolute inset-0 m-auto h-10 w-10 text-primary-300" />
                  {photo && (
                    <img
                      src={photo}
                      alt=""
                      loading="lazy"
                      onError={hideOnError}
                      className="relative h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5"><TypePill type={item.type} /></span>
                  <span className="absolute right-2.5 top-2.5"><StatusPill status={item.status} /></span>
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{item.name}</h3>
                    <span className="shrink-0 rounded-full bg-primary-50 px-2 py-0.5 text-[9px] font-semibold text-primary-600">
                      {item.category}
                    </span>
                  </div>

                  <div className="mt-1.5 space-y-1 text-[10.5px] text-muted">
                    <p className="flex items-center gap-1.5 truncate">
                      <CalendarDays size={11} className="shrink-0" />
                      {item.type === 'found' ? 'Found' : 'Lost'} · {formatDate(item.createdAt)}
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin size={11} className="shrink-0" />
                      {item.location}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 border-t border-line/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => setViewing(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-ink transition hover:border-primary-300 hover:text-primary-600"
                    >
                      <Eye size={12} /> Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(item)}
                      aria-label={`Edit ${item.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(item)}
                      aria-label={`Delete ${item.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-danger-600 transition hover:bg-danger-50"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Review modal */}
      {viewing && (
        <Modal open onClose={() => setViewing(null)} title={viewing.name} wide>
          <div className="space-y-3">
            <div className="relative h-40 overflow-hidden rounded-xl bg-gradient-to-br from-primary-50 to-primary-100">
              <Package className="absolute inset-0 m-auto h-12 w-12 text-primary-300" />
              {photoForItem(viewing) && (
                <img
                  src={photoForItem(viewing)}
                  alt=""
                  onError={hideOnError}
                  className="relative h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TypePill type={viewing.type} />
              <StatusPill status={viewing.status} />
              <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[10px] font-semibold text-primary-600">
                {viewing.category}
              </span>
              <span className="text-[10px] font-semibold text-muted">{viewing.ref}</span>
            </div>
            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-muted">
              {viewing.description || 'No description provided.'}
            </p>
            <div className="grid grid-cols-1 gap-2 text-[11px] text-muted sm:grid-cols-2">
              <p className="flex items-center gap-1.5"><MapPin size={12} /> {viewing.location}</p>
              <p className="flex items-center gap-1.5"><CalendarDays size={12} /> {formatDate(viewing.createdAt)}</p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
              {(viewing.status === 'pending' || (viewing.type === 'found' && !viewing.itemReceived)) && (
                <Button variant="danger" onClick={() => { rejectItem(viewing.id, user?.id, 'Rejected by admin'); push('Report rejected.', 'success'); setViewing(null) }}>
                  Reject
                </Button>
              )}
              {['available', 'matched', 'claim-submitted'].includes(viewing.status) && (
                <Button variant="secondary" onClick={() => { markUnclaimed(viewing.id, 'Pending school policy decision'); push('Marked unclaimed.', 'success'); setViewing(null) }}>
                  Mark unclaimed
                </Button>
              )}
              {viewing.status === 'rejected' && (
                <Button variant="secondary" onClick={() => { updateItem(viewing.id, { status: 'pending' }); push('Report restored to pending.', 'success'); setViewing(null) }}>
                  Restore
                </Button>
              )}
              <Button
                icon={CheckCircle2}
                onClick={() => contextualAction(viewing)}
              >
                {viewing.status === 'pending' && viewing.type === 'lost'
                  ? 'Approve report'
                  : viewing.type === 'found' && !viewing.itemReceived
                    ? 'Receive & publish'
                    : 'Edit item'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {adding && <ItemForm onClose={() => setAdding(false)} onSave={create} />}
      {editing && (
        <ItemForm
          editing={editing}
          onClose={() => setEditing(null)}
          onSave={(form) => {
            editItem(
              editing.id,
              { name: form.name, category: form.category, location: form.location, description: form.description, date: form.date },
              user?.name,
            )
            push('Item updated and logged.', 'success')
            setEditing(null)
          }}
        />
      )}

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete item">
        <div className="space-y-4 text-sm text-muted">
          <p>
            Permanently delete <b className="text-ink">{deleting?.name}</b> and its claims? This
            cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => { deleteItem(deleting.id); push('Item deleted.', 'success'); setDeleting(null) }}>
              Delete item
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
