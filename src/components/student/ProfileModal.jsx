import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Modal from '../common/Modal'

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

export default function ProfileModal({ onClose }) {
  const { user, users, updateUser } = useAuth()
  const { push } = useToast()
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    studentId: user?.studentId || '',
    course: user?.course || '',
    contact: user?.contact || '',
  })

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setPwField = (key) => (e) => setPw((p) => ({ ...p, [key]: e.target.value }))

  function save(e) {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    if (!name || !email) return push('Name and email are required.', 'error')
    if (users.some((u) => u.id !== user.id && u.email.toLowerCase() === email)) {
      return push('That email is already used by another account.', 'error')
    }
    updateUser(user.id, {
      name,
      email,
      studentId: form.studentId.trim(),
      course: form.course.trim(),
      contact: form.contact.trim(),
    })
    push('Profile updated.', 'success')
    onClose()
  }

  function changePassword(e) {
    e.preventDefault()
    if (pw.current !== user.password) return push('Current password is incorrect.', 'error')
    if (pw.next.length < 6) return push('New password must be at least 6 characters.', 'error')
    if (pw.next === pw.current) return push('Choose a password different from your current one.', 'error')
    if (pw.next !== pw.confirm) return push('Passwords do not match.', 'error')
    updateUser(user.id, { password: pw.next })
    setPw({ current: '', next: '', confirm: '' })
    push('Password updated.', 'success')
  }

  return (
    <Modal open onClose={onClose} title="Edit profile">
      <div className="space-y-4">
      <form className="space-y-3" onSubmit={save}>
        <div className="flex items-center gap-3 rounded-xl bg-primary-50/60 px-3.5 py-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-600 text-[12px] font-bold text-white">
            {initials(form.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-ink">{form.name || 'Your name'}</p>
            <p className="truncate text-[10.5px] text-muted">{form.email || 'you@school.edu'}</p>
          </div>
        </div>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Full name *</span>
          <input value={form.name} onChange={set('name')} className={inputCls} required />
        </label>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Email *</span>
          <input type="email" value={form.email} onChange={set('email')} className={inputCls} required />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Student ID</span>
            <input value={form.studentId} onChange={set('studentId')} className={inputCls} placeholder="2026-0000" />
          </label>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Course</span>
            <input value={form.course} onChange={set('course')} className={inputCls} placeholder="BS Computer Science" />
          </label>
        </div>

        <label className="block">
          <span className="text-[11.5px] font-semibold text-ink">Contact number</span>
          <input value={form.contact} onChange={set('contact')} className={inputCls} placeholder="0917 000 0000" />
        </label>

        <p className="text-[10px] leading-relaxed text-muted">
          These details are used to verify claims and contact you about items you report.
        </p>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-[12px] font-semibold text-muted transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-primary-600 px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-primary-700"
          >
            Save profile
          </button>
        </div>
      </form>

      <div className="border-t border-line pt-4">
        <p className="text-[12.5px] font-bold text-ink">Change password</p>
        <p className="text-[10px] text-muted">Use at least 6 characters.</p>
        <form className="mt-2.5 space-y-3" onSubmit={changePassword}>
          <label className="block">
            <span className="text-[11.5px] font-semibold text-ink">Current password</span>
            <input
              type="password"
              value={pw.current}
              onChange={setPwField('current')}
              className={inputCls}
              autoComplete="current-password"
              required
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">New password</span>
              <input
                type="password"
                value={pw.next}
                onChange={setPwField('next')}
                className={inputCls}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Confirm new password</span>
              <input
                type="password"
                value={pw.confirm}
                onChange={setPwField('confirm')}
                className={inputCls}
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl border border-line bg-white px-4 py-2.5 text-[11.5px] font-semibold text-ink transition hover:bg-slate-50"
            >
              Update password
            </button>
          </div>
        </form>
      </div>
      </div>
    </Modal>
  )
}
