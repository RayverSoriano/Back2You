import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, processPhoto } from '../../utils/helpers'
import PageHero from '../../components/student/PageHero'

const CAMPUS_SPOTS = [
  'Engineering Library',
  'Student Union',
  'Main Building',
  'Science Hall',
  'Humanities Building',
  'Arts Center',
  'Recreation Center',
  'Cafeteria',
  'East Quad',
]

const inputCls =
  'mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary-400 focus:ring-2 focus:ring-primary-100'

export default function ReportItem() {
  const { user } = useAuth()
  const { addItem } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [type, setType] = useState('lost')
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    hiddenDetails: '',
    building: '',
    area: '',
    specific: '',
    date: new Date().toISOString().slice(0, 10),
    photo: null,
  })
  const [customBuilding, setCustomBuilding] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const usesCustomSpot = form.building === '__other__'

  async function onPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return push('Please choose an image file.', 'error')
    setBusy(true)
    try {
      const photo = await processPhoto(file)
      setForm((f) => ({ ...f, photo }))
      push('Photo attached.', 'success')
    } catch {
      push('Could not read that image.', 'error')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function publish(e) {
    e.preventDefault()
    const building = usesCustomSpot ? customBuilding.trim() : form.building.trim()
    if (!form.name.trim() || !form.category || !form.description.trim() || !building) {
      return push('Please fill in all required fields.', 'error')
    }
    const location = [building, form.specific.trim()].filter(Boolean).join(' · ')
    addItem({
      type,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      hiddenDetails: form.hiddenDetails.trim() || undefined,
      location,
      building,
      area: form.area.trim(),
      specific: form.specific.trim(),
      date: form.date,
      photo: form.photo,
      status: 'pending',
      reportedBy: user?.id,
      matchedWith: null,
    })
    push(
      type === 'found'
        ? 'Found item broadcast. Other students are now notified.'
        : 'Lost item report saved.',
      'success',
    )
    navigate('/app/student/my-items')
  }

  return (
    <div className="space-y-5">
      <PageHero
        size="sm"
        title="Report an Item"
        subtitle="Found or lost something? Report it here."
        photo={null}
        art={<ClipboardArt />}
      />

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => setType('lost')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[12.5px] font-semibold transition sm:w-auto ${
            type === 'lost'
              ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
              : 'border border-line bg-white text-primary-600 hover:border-primary-200'
          }`}
        >
          <AlertCircle size={15} /> Report Lost Item
        </button>
        <button
          type="button"
          onClick={() => setType('found')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[12.5px] font-semibold transition sm:w-auto ${
            type === 'found'
              ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
              : 'border border-line bg-white text-emerald-600 hover:border-emerald-200'
          }`}
        >
          <Sparkles size={15} /> Report Found Item
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[290px_1fr] xl:grid-cols-[320px_1fr]">
        {/* Left hand-holding panel */}
        <div className="relative overflow-hidden self-start rounded-[20px] border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-primary-100/70 p-6">
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary-200/40 blur-2xl" />
          <div className="relative">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-primary-600 shadow-sm">
              <Search size={28} />
            </span>
            <h2 className="mt-4 text-[17px] font-bold leading-snug text-navy-900">
              Let&apos;s get your item
              <br />
              reported!
            </h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              Provide the necessary details so we can help you.
            </p>

            <ul className="mt-5 space-y-2.5 text-[11px] text-muted">
              {[
                'Verifiable details stay private.',
                type === 'found'
                  ? 'Hand the item to Campus Safety after reporting.'
                  : 'You will be notified if a match appears.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-white/70 bg-white/70 px-3.5 py-3">
              <p className="text-[10.5px] font-bold text-navy-900">Lost &amp; Found office</p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                Student Union 112 · Mon–Fri, 8:00 AM – 5:00 PM
                <br />
                Ext. 4420
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={publish} className="rounded-[20px] border border-line bg-white p-5 soft-card sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">
                Item Name <span className="text-danger-600">*</span>
              </span>
              <input
                value={form.name}
                onChange={set('name')}
                className={inputCls}
                placeholder="e.g. Black Backpack"
                required
              />
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">
                Category <span className="text-danger-600">*</span>
              </span>
              <select value={form.category} onChange={set('category')} className={inputCls} required>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                <MapPin size={12} className="text-primary-500" /> Location <span className="text-danger-600">*</span>
              </span>
              <select value={form.building} onChange={set('building')} className={inputCls} required>
                <option value="">Select location</option>
                {CAMPUS_SPOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="__other__">Other location…</option>
              </select>
              {usesCustomSpot && (
                <input
                  value={customBuilding}
                  onChange={(e) => setCustomBuilding(e.target.value)}
                  className={inputCls}
                  placeholder="Name the building or area"
                  required
                />
              )}
            </label>

            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">Specific spot</span>
              <input
                value={form.specific}
                onChange={set('specific')}
                className={inputCls}
                placeholder="e.g. 2F study carrels"
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="text-[11.5px] font-semibold text-ink">
              Description <span className="text-danger-600">*</span>
            </span>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={3}
              className={inputCls}
              placeholder={
                type === 'found'
                  ? 'Generic details only — no unique marks, serial numbers, or contents.'
                  : 'Include brand, color, unique marks, contents, or other identifying details.'
              }
              required
            />
          </label>

          {type === 'found' && (
            <label className="mt-4 block">
              <span className="text-[11.5px] font-semibold text-ink">
                Private identifying details <span className="font-normal text-muted">(hidden from the public)</span>
              </span>
              <textarea
                value={form.hiddenDetails}
                onChange={set('hiddenDetails')}
                rows={2}
                className={inputCls}
                placeholder="Serial number, unique marks, contents — used only to verify claims."
              />
            </label>
          )}

          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            <label className="block sm:w-52">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                <CalendarDays size={12} className="text-primary-500" /> Date
              </span>
              <input type="date" value={form.date} onChange={set('date')} className={inputCls} />
            </label>

            <div className="min-w-0 flex-1">
              <span className="text-[11.5px] font-semibold text-ink">
                Photo <span className="font-normal text-muted">(optional)</span>
              </span>
              <div className="mt-1.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-line bg-slate-50/70 px-4 py-3 text-[11.5px] font-semibold text-ink transition hover:border-primary-300 hover:bg-primary-50/50"
                >
                  <ImagePlus size={15} className="text-primary-500" />
                  {busy ? 'Processing…' : form.photo ? 'Replace photo' : 'Add a photo'}
                </button>
                {form.photo && (
                  <>
                    <img src={form.photo} alt="Preview" className="h-11 w-11 rounded-lg object-cover ring-1 ring-line" />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, photo: null }))}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-danger-600 hover:underline"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
            </div>
          </div>

          <p className="mt-4 rounded-xl bg-primary-50/70 px-3.5 py-2.5 text-[10.5px] leading-relaxed text-primary-800">
            Avoid publishing serial numbers, passwords, or other sensitive proof — those stay private and are checked
            during claim verification.
          </p>

          <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-line bg-white px-5 py-2.5 text-[12px] font-semibold text-ink transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-[12px] font-semibold text-white shadow-sm shadow-primary-600/30 transition hover:bg-primary-700 disabled:opacity-60"
              disabled={busy}
            >
              Submit Report →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ClipboardArt() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
      <rect x="12" y="10" width="34" height="44" rx="7" fill="white" fillOpacity="0.92" />
      <rect x="22" y="6" width="14" height="9" rx="3" fill="#BFD3FE" />
      <path d="M20 24h18M20 32h18M20 40h11" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="46" cy="44" r="12" fill="#2563EB" />
      <path d="M41 44.5l3.4 3.4L52 41.2" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
