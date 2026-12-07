import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bell,
  KeyRound,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { CAMPUS_PHOTO, hideOnError } from '../../utils/photos'
import Modal from '../../components/common/Modal'
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
} from '../../components/admin/AdminUI'

const inputCls =
  'mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary-400'

const SECTIONS = [
  { key: 'profile', label: 'Profile', icon: UserRound },
  { key: 'security', label: 'Security', icon: ShieldCheck },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'preferences', label: 'System Preferences', icon: SlidersHorizontal },
]

function initials(name) {
  return (name || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold text-ink">{label}</p>
        {description && <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          checked ? 'bg-primary-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}

export default function Settings() {
  const { user, updateUser } = useAuth()
  const { resetDemo, campus, updateCampus } = useData()
  const { push } = useToast()
  const [params] = useSearchParams()
  const [prefs, setPrefs] = useLocalStorage('Back2You_admin_prefs', {
    emailDigest: true,
    claimAlerts: true,
    browserAlerts: true,
    weeklySummary: false,
  })
  const [section, setSection] = useState(() => {
    const tab = params.get('tab')
    return SECTIONS.some((s) => s.key === tab) ? tab : 'profile'
  })
  const [identity, setIdentity] = useState({
    name: campus?.name || 'Northbridge University',
    term: campus?.term || '',
    banner: campus?.banner || '',
  })
  const [editing, setEditing] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })

  useEffect(() => {
    const tab = params.get('tab')
    if (tab && SECTIONS.some((s) => s.key === tab)) setSection(tab)
  }, [params])

  const setPref = (key) => (value) => setPrefs((p) => ({ ...p, [key]: value }))

  function saveIdentity(e) {
    e.preventDefault()
    if (!identity.name.trim()) return push('University name is required.', 'error')
    updateCampus({ name: identity.name, term: identity.term, banner: identity.banner })
    push('Campus identity updated.', 'success')
  }

  function handleBannerFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return push('Choose an image file.', 'error')
    if (file.size > 12 * 1024 * 1024) return push('Choose an image under 12 MB.', 'error')

    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, 1600 / image.width, 900 / image.height)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) return push('Could not process that image.', 'error')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        setIdentity((v) => ({ ...v, banner: canvas.toDataURL('image/jpeg', 0.82) }))
        push('Banner photo ready. Save changes to apply.', 'success')
      }
      image.onerror = () => push('Could not read that image.', 'error')
      image.src = reader.result
    }
    reader.onerror = () => push('Could not read that file.', 'error')
    reader.readAsDataURL(file)
  }

  function saveProfile(form) {
    updateUser(user.id, {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      contact: form.contact.trim(),
    })
    push('Profile updated.', 'success')
    setEditing(false)
  }

  function changePassword(e) {
    e.preventDefault()
    if (pw.current !== user.password) return push('Current password is incorrect.', 'error')
    if (pw.next.length < 6) return push('New password must be at least 6 characters.', 'error')
    if (pw.next !== pw.confirm) return push('Passwords do not match.', 'error')
    updateUser(user.id, { password: pw.next })
    setPw({ current: '', next: '', confirm: '' })
    push('Password updated.', 'success')
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle="Manage your account and system preferences." />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_1fr]">
        <Card padded={false} className="overflow-hidden">
          <ul className="divide-y divide-line/70">
            {SECTIONS.map(({ key, label, icon: Icon }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setSection(key)}
                  className={`flex w-full items-center gap-2.5 px-4 py-3 text-left text-[11.5px] font-medium transition ${
                    section === key
                      ? 'bg-primary-50 font-semibold text-primary-700'
                      : 'text-muted hover:bg-slate-50 hover:text-ink'
                  }`}
                >
                  <Icon size={15} className={section === key ? 'text-primary-600' : 'text-slate-400'} />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4">
          {section === 'profile' && (
            <>
              <Card>
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-primary-600 text-[16px] font-bold text-white">
                      {initials(user?.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">{user?.name}</p>
                      <p className="text-[11px] text-muted">{user?.email}</p>
                      <div className="mt-1"><StatusPill status={user?.role === 'admin' ? 'admin' : 'student'} /></div>
                    </div>
                  </div>
                  <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
                    Edit Profile
                  </Button>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-2">
                  {[
                    ['Full name', user?.name],
                    ['Email address', user?.email],
                    ['Role', user?.role === 'admin' ? 'Administrator' : 'Student'],
                    ['Contact number', user?.contact || '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-slate-50/70 px-3.5 py-2.5">
                      <dt className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
                      <dd className="mt-0.5 truncate text-[11.5px] font-medium text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Card>

              <Card>
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[12.5px] font-bold text-ink">Change Password</p>
                    <p className="text-[10.5px] text-muted">Update your password for account security.</p>
                  </div>
                  <Button variant="secondary" icon={KeyRound} onClick={() => setSection('security')}>
                    Change Password
                  </Button>
                </div>
              </Card>
            </>
          )}

          {section === 'security' && (
            <Card>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-50 text-primary-600">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-ink">Password & security</p>
                  <p className="text-[10.5px] text-muted">Keep your administrator account protected.</p>
                </div>
              </div>

              <form onSubmit={changePassword} className="mt-4 max-w-md space-y-3">
                <label className="block">
                  <span className="text-[11px] font-semibold text-ink">Current password</span>
                  <input
                    type="password"
                    value={pw.current}
                    onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
                    className={inputCls}
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-ink">New password</span>
                  <input
                    type="password"
                    value={pw.next}
                    onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
                    className={inputCls}
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-ink">Confirm new password</span>
                  <input
                    type="password"
                    value={pw.confirm}
                    onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                    className={inputCls}
                    required
                  />
                </label>
                <Button type="submit">Update password</Button>
              </form>
            </Card>
          )}

          {section === 'notifications' && (
            <Card>
              <p className="text-[12.5px] font-bold text-ink">Notification preferences</p>
              <p className="text-[10.5px] text-muted">Choose what the admin desk is alerted about.</p>
              <div className="mt-2 divide-y divide-line/70">
                <Toggle
                  label="New claim alerts"
                  description="Get notified when a student submits an ownership claim."
                  checked={prefs.claimAlerts}
                  onChange={setPref('claimAlerts')}
                />
                <Toggle
                  label="Browser notifications"
                  description="Show desktop notifications for new reports and claims."
                  checked={prefs.browserAlerts}
                  onChange={setPref('browserAlerts')}
                />
                <Toggle
                  label="Daily email digest"
                  description="Receive a summary of portal activity every morning."
                  checked={prefs.emailDigest}
                  onChange={setPref('emailDigest')}
                />
              </div>
            </Card>
          )}

          {section === 'preferences' && (
            <>
              <Card>
                <p className="text-[12.5px] font-bold text-ink">Campus identity</p>
                <p className="text-[10.5px] text-muted">
                  Shown in the top bar and page banners across both portals.
                </p>
                <form onSubmit={saveIdentity} className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[11.5px] font-semibold text-ink">University name</span>
                      <input
                        value={identity.name}
                        onChange={(e) => setIdentity((v) => ({ ...v, name: e.target.value }))}
                        className={inputCls}
                        placeholder="Northbridge University"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11.5px] font-semibold text-ink">Term / semester</span>
                      <input
                        value={identity.term}
                        onChange={(e) => setIdentity((v) => ({ ...v, term: e.target.value }))}
                        className={inputCls}
                        placeholder="Fall 2026"
                      />
                    </label>
                  </div>
                  <div className="rounded-xl border border-line bg-slate-50/60 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-semibold text-ink">Banner photo</p>
                        <p className="text-[10px] text-muted">
                          Fills the banner on every page. Wide photos work best.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {identity.banner && (
                          <button
                            type="button"
                            onClick={() => setIdentity((v) => ({ ...v, banner: '' }))}
                            className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-muted transition hover:text-ink"
                          >
                            Use default
                          </button>
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-600 px-2.5 py-1.5 text-[10.5px] font-semibold text-white transition hover:bg-primary-700">
                          <Upload size={12} /> Upload photo
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleBannerFile}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                    <div className="mt-2.5 h-28 w-full overflow-hidden rounded-lg bg-primary-50">
                      <img
                        src={identity.banner || CAMPUS_PHOTO}
                        alt="Banner preview"
                        onError={hideOnError}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit">Save changes</Button>
                  </div>
                </form>
              </Card>

              <Card>
                <p className="text-[12.5px] font-bold text-ink">System preferences</p>
                <p className="text-[10.5px] text-muted">Portal behaviour for the whole admin desk.</p>
                <div className="mt-2 divide-y divide-line/70">
                  <Toggle
                    label="Weekly performance summary"
                    description="Email the team a weekly report on recoveries and pending claims."
                    checked={prefs.weeklySummary}
                    onChange={setPref('weeklySummary')}
                  />
                  <Toggle
                    label="Claim alerts on dashboard"
                    description="Highlight claims awaiting review in the dashboard hero."
                    checked={prefs.claimAlerts}
                    onChange={setPref('claimAlerts')}
                  />
                </div>
              </Card>

              <Card className="border-danger-100 bg-danger-50/30">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[12.5px] font-bold text-danger-600">Reset demo data</p>
                    <p className="text-[10.5px] text-muted">
                      Restore the original demo items, claims and flags. Registered accounts stay intact.
                    </p>
                  </div>
                  <Button variant="danger" icon={Trash2} onClick={() => setResetting(true)}>
                    Reset demo
                  </Button>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {editing && (
        <Modal open onClose={() => setEditing(false)} title="Edit profile">
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              saveProfile({
                name: data.get('name'),
                email: data.get('email'),
                contact: data.get('contact'),
              })
            }}
          >
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Full name</span>
              <input name="name" defaultValue={user?.name} className={inputCls} required />
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Email address</span>
              <input type="email" name="email" defaultValue={user?.email} className={inputCls} required />
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Contact number</span>
              <input name="contact" defaultValue={user?.contact || ''} className={inputCls} placeholder="0917 000 0000" />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </Modal>
      )}

      <Modal open={resetting} onClose={() => setResetting(false)} title="Reset demo data">
        <div className="space-y-4 text-sm text-muted">
          <p>Restore the original demo items, claims and flags? Registered accounts stay intact.</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetting(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo()
                setResetting(false)
                push('Demo data restored.', 'success')
              }}
            >
              Reset demo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
