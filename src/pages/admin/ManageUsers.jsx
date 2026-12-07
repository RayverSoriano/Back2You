import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Modal from '../../components/common/Modal'
import {
  Button,
  Card,
  PageHeader,
  SearchField,
  SelectField,
  StatusPill,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

const PAGE_SIZE = 8
const inputCls =
  'mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary-400'

function initials(name) {
  return (name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function UserModal({ editing, onClose, onSave }) {
  const [form, setForm] = useState({
    name: editing?.name || '',
    email: editing?.email || '',
    role: editing?.role || 'student',
    status: editing?.status || 'active',
    studentId: editing?.studentId || '',
    course: editing?.course || '',
    contact: editing?.contact || '',
    password: '',
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <Modal open onClose={onClose} title={editing ? `Edit ${editing.name}` : 'Add user'}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(form)
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Full name *</span>
            <input value={form.name} onChange={set('name')} className={inputCls} required />
          </label>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Email *</span>
            <input type="email" value={form.email} onChange={set('email')} className={inputCls} required />
          </label>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Role</span>
            <select value={form.role} onChange={set('role')} className={inputCls}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Status</span>
            <select value={form.status} onChange={set('status')} className={inputCls}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>

        {form.role === 'student' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Student ID</span>
              <input value={form.studentId} onChange={set('studentId')} className={inputCls} placeholder="2026-0000" />
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Course</span>
              <input value={form.course} onChange={set('course')} className={inputCls} placeholder="BS Computer Science" />
            </label>
            <label className="col-span-full block">
              <span className="text-[11.5px] font-semibold text-ink">Contact number</span>
              <input value={form.contact} onChange={set('contact')} className={inputCls} placeholder="0917 000 0000" />
            </label>
          </div>
        )}

        {!editing && (
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">
              Temporary password <span className="font-normal text-muted">(defaults to student123)</span>
            </span>
            <input value={form.password} onChange={set('password')} className={inputCls} placeholder="student123" />
          </label>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{editing ? 'Save changes' : 'Add user'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function ManageUsers() {
  const { users, user: sessionUser, addUser, removeUser, updateUser } = useAuth()
  const { push } = useToast()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(0)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(
    () =>
      users
        .filter((u) => (role === 'all' ? true : u.role === role))
        .filter((u) => {
          if (!query.trim()) return true
          const k = query.toLowerCase()
          return [u.name, u.email, u.studentId, u.course].join(' ').toLowerCase().includes(k)
        }),
    [users, role, query],
  )

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const rows = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE)

  function save(data) {
    if (editing) {
      if (editing.id === sessionUser?.id && data.role !== 'admin') {
        return push('You cannot remove your own admin role.', 'error')
      }
      if (editing.id === sessionUser?.id && data.status === 'inactive') {
        return push('You cannot deactivate the account you are signed in with.', 'error')
      }
      updateUser(editing.id, {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: data.role,
        status: data.status,
        studentId: data.studentId.trim(),
        course: data.course.trim(),
        contact: data.contact.trim(),
      })
      push('User updated.', 'success')
      setEditing(null)
      return
    }
    const res = addUser(data)
    if (!res.ok) return push(res.error, 'error')
    push('User account created.', 'success')
    setAdding(false)
  }

  function remove(u) {
    const res = removeUser(u.id)
    if (!res.ok) return push(res.error, 'error')
    push('User deleted.', 'success')
    setDeleting(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Users" subtitle="View and manage student and staff accounts.">
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add User
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <SearchField value={query} onChange={setQuery} placeholder="Search name, email or ID…" />
        <SelectField
          label="Filter by role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            setPage(0)
          }}
          options={[
            { value: 'all', label: 'All Roles' },
            { value: 'student', label: 'Students' },
            { value: 'admin', label: 'Admins' },
          ]}
        />
      </div>

      <TableShell>
        <table className="w-full min-w-[720px]">
          <thead className="bg-[#F8FAFF]">
            <tr>
              <th className={th}>Profile</th>
              <th className={th}>Email</th>
              <th className={th}>Role</th>
              <th className={th}>Status</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center">
                  <UserRound className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-1.5 text-[12px] font-semibold text-ink">No users match</p>
                  <p className="text-[10.5px] text-muted">Try another name or role.</p>
                </td>
              </tr>
            ) : (
              rows.map((u) => (
                <tr key={u.id} className="border-t border-line/70 transition hover:bg-primary-50/30">
                  <td className={td}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                          u.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-primary-100 text-primary-700'
                        }`}
                      >
                        {initials(u.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-ink">{u.name}</p>
                        <p className="truncate text-[10px] text-muted">
                          {u.role === 'admin' ? 'Campus Safety staff' : u.course || u.studentId || 'Student'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>{u.email}</td>
                  <td className={td}><StatusPill status={u.role} /></td>
                  <td className={td}><StatusPill status={u.status || 'active'} /></td>
                  <td className={td}>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(u)}
                        aria-label={`Edit ${u.name}`}
                        className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(u)}
                        aria-label={`Delete ${u.name}`}
                        disabled={u.id === sessionUser?.id}
                        className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-danger-600 transition hover:bg-danger-50 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-line px-4 py-3 text-[10.5px] text-muted sm:flex-row">
          <span>
            Showing {filtered.length === 0 ? 0 : current * PAGE_SIZE + 1}–
            {Math.min(filtered.length, (current + 1) * PAGE_SIZE)} of {filtered.length} users
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={current === 0}
              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-ink transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={13} />
            </button>
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={`grid h-7 w-7 place-items-center rounded-lg text-[10.5px] font-semibold transition ${
                  i === current
                    ? 'bg-primary-600 text-white'
                    : 'border border-line bg-white text-muted hover:bg-slate-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
              disabled={current === pages - 1}
              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-ink transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </TableShell>

      <Card className="border-primary-100 bg-primary-50/40">
        <p className="text-[11px] leading-relaxed text-primary-800">
          <b>Tip:</b> deactivated accounts cannot sign in, but their reports and claim history stay
          intact for the custody record.
        </p>
      </Card>

      {adding && <UserModal onClose={() => setAdding(false)} onSave={save} />}
      {editing && <UserModal editing={editing} onClose={() => setEditing(null)} onSave={save} />}

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete user">
        <div className="space-y-4 text-sm text-muted">
          <p>
            Delete <b className="text-ink">{deleting?.name}</b>? Their reports remain, but the
            account can no longer sign in.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => remove(deleting)}>
              Delete user
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
