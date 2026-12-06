import { useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, formatDateTime } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import EmptyState from '../../components/common/EmptyState'

const typeTone = { found: 'bg-ok-50 text-ok-600', lost: 'bg-warn-50 text-warn-600' }

export default function ManagePosts() {
  const { items, updateItem, deleteItem, users, approveItem, confirmItemReceived, markUnclaimed, editItem } = useData()
  const { user } = useAuth()
  const { push } = useToast()
  const [keyword, setKeyword] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState([])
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

  const allSelected = list.length > 0 && list.every((i) => selected.includes(i.id))
  const toggleAll = () => setSelected(allSelected ? [] : list.map((i) => i.id))
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  function bulk(newStatus, label) {
    selected.forEach((id) => updateItem(id, { status: newStatus }))
    push(`${selected.length} post(s) ${label}.`, 'success')
    setSelected([])
  }

  function bulkDelete() {
    selected.forEach((id) => deleteItem(id))
    push(`${selected.length} post(s) deleted.`, 'success')
    setSelected([])
  }

  const stats = [
    ['ALL POSTS', items.length, 'text-primary-600'],
    ['PUBLISHED', items.filter((i) => i.status === 'approved').length, 'text-ok-600'],
    ['PENDING', items.filter((i) => i.status === 'pending').length, 'text-warn-600'],
    ['ARCHIVED', items.filter((i) => i.status === 'archived').length, 'text-muted'],
  ]

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Content Operations</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Manage posts</h1>
      <p className="mt-1.5 text-[14px] text-muted">Review, edit, publish, archive, or remove campus lost-and-found records.</p>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([t, v, c]) => (
          <div key={t} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-4 py-3">
            <span className={`text-[10px] font-bold ${c}`}>● {t}</span>
            <span className="shrink-0 text-[12px] font-bold text-ink">{v}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} className="h-[42px] min-w-[200px] flex-1 rounded-[10px] border border-line bg-white px-4 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="Search ID, title, reporter or location" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-[42px] rounded-[10px] border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none">
          <option value="all">All types</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-[42px] rounded-[10px] border border-line bg-white px-3 text-[12px] font-semibold text-ink outline-none">
          <option value="all">All statuses</option>
          {['pending', 'approved', 'available', 'matched', 'claim-submitted', 'claim-approved', 'claimed', 'returned', 'rejected', 'unclaimed', 'archived'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {selected.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-50 px-4 py-2.5">
          <p className="text-[12px] font-semibold text-primary-800">▦ {selected.length} post(s) selected</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => bulk('approved', 'published')} className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink">Publish</button>
            <button onClick={() => bulk('archived', 'archived')} className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink">Archive</button>
            <button onClick={bulkDelete} className="rounded-lg bg-danger-50 px-3 py-1.5 text-[11px] font-bold text-danger-600">Delete</button>
          </div>
        </div>
      )}

      {list.length === 0 ? (
        <div className="mt-4"><EmptyState title="No posts match" hint="Try changing your filters." /></div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wide text-muted">
                <th className="p-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
                <th className="p-3">Item</th><th className="p-3">Type</th><th className="p-3">Category</th><th className="p-3">Location</th><th className="p-3">Status</th><th className="p-3">Reported</th><th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const who = users.find((u) => u.id === p.reportedBy)
                return (
                  <tr key={p.id} className={`border-b border-slate-50 last:border-0 ${selected.includes(p.id) ? 'bg-primary-50/50' : ''}`}>
                    <td className="p-3"><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} /></td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-300">
                          {p.photo && <img src={p.photo} alt="" className="h-full w-full object-cover" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{p.name}</p>
                          <p className="truncate text-[10px] text-muted">{who?.name || 'Unknown'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${typeTone[p.type]}`}>{p.type}</span></td>
                    <td className="p-3 text-muted">{p.category}</td>
                    <td className="p-3 text-muted">{p.location}{p.ref ? <span className="block text-[10px] text-muted/70">{p.ref}</span> : null}</td>
                    <td className="p-3"><StatusBadge status={p.status} /></td>
                    <td className="p-3 text-muted">{formatDateTime(p.createdAt)}</td>
                    <td className="p-3">
                      <select
                        value=""
                        onChange={(e) => {
                          const action = e.target.value
                          e.target.value = ''
                          if (action === 'approve') { approveItem(p.id); push(`Approved “${p.name}”.`, 'success') }
                          else if (action === 'approve-report') { approveItem(p.id); push(`Report approved “${p.name}”. Waiting for physical handover.`, 'success') }
                          else if (action === 'receive') { confirmItemReceived(p.id); push(`“${p.name}” received & published.`, 'success') }
                          else if (action === 'unclaimed') { markUnclaimed(p.id, 'Pending school policy decision'); push(`“${p.name}” marked unclaimed.`, 'success') }
                          else if (action === 'restore') { updateItem(p.id, { status: 'pending' }); push(`Re-activated “${p.name}”.`, 'success') }
                          else if (action === 'edit') setEditing(p)
                          else if (action === 'delete') setDeleting(p)
                        }}
                        className="h-[30px] w-[150px] rounded-lg border border-line bg-white px-2 text-[11px] font-semibold text-ink outline-none"
                      >
                        <option value="" disabled>Actions…</option>
                        {p.status === 'pending' && p.type === 'lost' && <option value="approve" className="text-ok-600">🟢 Approve</option>}
                        {p.status === 'pending' && p.type === 'found' && <option value="approve-report" className="text-ok-600">🟢 Approve report</option>}
                        {p.status === 'pending' && p.type === 'found' && <option value="receive" className="text-primary-600">🔵 ✓ Received & publish</option>}
                        {p.status === 'approved' && p.type === 'found' && !p.itemReceived && <option value="receive" className="text-primary-600">🔵 ✓ Received & publish</option>}
                        {p.status === 'rejected' && <option value="restore" className="text-ink">⚪ Restore</option>}
                        {['available', 'matched', 'claim-submitted', 'pending', 'approved'].includes(p.status) && <option value="unclaimed" className="text-orange-600">🟠 Unclaimed</option>}
                        <option value="edit" className="text-primary-600">🔵 ✎ Edit</option>
                        <option value="delete" className="text-danger-600">🔴 🗑 Delete</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="flex flex-col gap-2 p-3 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>Showing {list.length} of {items.length} posts</span>
          </div>
        </div>
      )}

      {editing && (
        <EditModal
          item={editing}
          onSave={(patch) => { editItem(editing.id, patch, user?.name); push('Item updated and logged.', 'success'); setEditing(null) }}
          onClose={() => setEditing(null)}
        />
      )}

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete post">
        <div className="space-y-4 text-sm text-muted">
          <p>Permanently delete “{deleting?.name}” and its claims? This cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setDeleting(null)} className="rounded-xl px-4 py-2 font-semibold text-muted hover:bg-slate-100">Cancel</button>
            <button onClick={() => { deleteItem(deleting.id); push('Item deleted.', 'success'); setDeleting(null) }} className="rounded-xl bg-danger-600 px-4 py-2 font-semibold text-white hover:bg-red-700">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function EditModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({ name: item.name, category: item.category, description: item.description, location: item.location, date: item.date })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const input = 'mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none'
  return (
    <Modal open onClose={onClose} title={`Edit ${item.name}`}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="space-y-3">
        <label className="block"><span className="text-[12px] font-semibold text-ink">Item name</span><input value={form.name} onChange={set('name')} className={input} required /></label>
        <label className="block"><span className="text-[12px] font-semibold text-ink">Category</span>
          <select value={form.category} onChange={set('category')} className={input}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block"><span className="text-[12px] font-semibold text-ink">Location</span><input value={form.location} onChange={set('location')} className={input} required /></label>
        <label className="block"><span className="text-[12px] font-semibold text-ink">Description</span><textarea value={form.description} onChange={set('description')} rows={3} className={input} /></label>
        <label className="block"><span className="text-[12px] font-semibold text-ink">Date</span><input type="date" value={form.date} onChange={set('date')} className={input} /></label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:bg-slate-100">Cancel</button>
          <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">Save changes</button>
        </div>
      </form>
    </Modal>
  )
}
