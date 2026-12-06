import { useMemo, useState } from 'react'
import {
  Check,
  X,
  Pencil,
  Trash2,
  RotateCcw,
  Search,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, formatDateTime } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'
import Modal from '../common/Modal'
import EmptyState from '../common/EmptyState'
import ItemThumb from '../common/ItemThumb'
import Field, { TextInput, SelectInput, TextArea } from '../common/Field'

export default function ManagePosts() {
  const { items, updateItem, deleteItem, users } = useData()
  const { push } = useToast()
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const list = useMemo(
    () =>
      items
        .filter((i) => (type === 'all' ? true : i.type === type))
        .filter((i) => (status === 'all' ? true : i.status === status))
        .filter((i) => {
          if (!keyword.trim()) return true
          const k = keyword.toLowerCase()
          return [i.name, i.description, i.location, i.category].join(' ').toLowerCase().includes(k)
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [items, type, status, keyword],
  )

  const reporterOf = (id) => users.find((u) => u.id === id)

  function act(fn, msg) {
    fn()
    push(msg, 'success')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Manage posts</h1>
        <p className="text-sm text-slate-500">Review, moderate and clean up item reports.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative sm:col-span-1">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Searchâ€¦"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-primary-500 focus:bg-white"
          />
        </div>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
          Type
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <option value="all">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <option value="all">All statuses</option>
            {[ 'pending', 'approved', 'matched', 'claimed', 'returned', 'rejected', 'archived'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.length === 0 ? (
        <EmptyState title="No posts match" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Reporter</th>
                  <th className="px-4 py-3">Window</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((item) => {
                  const who = reporterOf(item.reportedBy)
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ItemThumb photo={item.photo} name={item.name} size="h-10 w-10" text="text-sm" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{item.name}</p>
                            <p className="truncate text-xs text-slate-400">
                              {item.category} Â· {item.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase text-white ${
                            item.type === 'lost'
                              ? item.status === 'claimed'
                                ? 'bg-teal-500'
                                : 'bg-red-500'
                              : 'bg-emerald-500'
                          }`}
                        >
                          {item.type === 'lost'
                            ? item.status === 'claimed'
                              ? 'claimed'
                              : 'lost'
                            : 'found'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p className="font-medium">{who?.name || 'Unknown'}</p>
                        <p className="text-slate-400">{who?.studentId || 'â€”'}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <p className="text-slate-400">{formatDateTime(item.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {item.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                title="Approve"
                                onClick={() => act(() => updateItem(item.id, { status: 'approved' }), `Approved â€œ${item.name}â€.`)}
                                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                <Check size={12} /> Approve
                              </button>
                              <button
                                type="button"
                                title="Reject"
                                onClick={() => act(() => updateItem(item.id, { status: 'rejected' }), `Rejected â€œ${item.name}â€.`)}
                                className="flex items-center gap-1 rounded-lg bg-red-100 px-2 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-200"
                              >
                                <X size={12} /> Reject
                              </button>
                            </>
                          )}
                          {item.status === 'rejected' && (
                            <button
                              type="button"
                              onClick={() => act(() => updateItem(item.id, { status: 'pending' }), `Re-activated â€œ${item.name}â€.`)}
                              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                            >
                              <RotateCcw size={12} /> Re-activate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className="flex items-center gap-1 rounded-lg bg-primary-100 px-2 py-1.5 text-[11px] font-semibold text-primary-700 hover:bg-primary-200"
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(item)}
                            className="flex items-center gap-1 rounded-lg bg-red-100 px-2 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-200"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <EditModal item={editing} onSave={(patch) => {
          updateItem(editing.id, patch)
          push('Item updated.', 'success')
          setEditing(null)
        }} onClose={() => setEditing(null)} />
      )}

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete post">
        <div className="space-y-4 text-sm text-slate-600">
          <p>
            Permanently delete â€œ{deleting?.name}â€ and its claims from the system? This cannot be
            undone.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="rounded-xl px-4 py-2 font-semibold text-slate-500 hover:bg-slate-100">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                deleteItem(deleting.id)
                push('Item deleted.', 'success')
                setDeleting(null)
              }}
              className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function EditModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item.name,
    category: item.category,
    description: item.description,
    location: item.location,
    date: item.date,
  })
  function set(k) {
    return (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  }
  return (
    <Modal open onClose={onClose} title={`Edit ${item.name}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave(form)
        }}
        className="space-y-3"
      >
        {item.photo && (
          <Field label="Photo">
            <ItemThumb photo={item.photo} name={item.name} size="h-40 w-full" text="text-3xl" />
          </Field>
        )}
        <Field label="Item name">
          <TextInput value={form.name} onChange={set('name')} required />
        </Field>
        <Field label="Category">
          <SelectInput value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Location">
          <TextInput value={form.location} onChange={set('location')} required />
        </Field>
        <Field label="Description">
          <TextArea value={form.description} onChange={set('description')} />
        </Field>
        <Field label="Date">
          <TextInput type="date" value={form.date} onChange={set('date')} />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  )
}
