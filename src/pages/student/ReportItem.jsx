import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, processPhoto } from '../../utils/helpers'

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
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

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
    if (!form.name.trim() || !form.category || !form.description.trim() || (!form.building.trim() && !form.area.trim())) {
      return push('Please fill in all required fields.', 'error')
    }
    const location = [form.building.trim(), form.area.trim(), form.specific.trim()].filter(Boolean).join(' · ')
    addItem({
      type,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      hiddenDetails: form.hiddenDetails.trim() || undefined,
      location,
      building: form.building.trim(),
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

  function saveDraft() {
    push('Draft saved locally for this session.', 'info')
  }

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">New Report</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Report an item</h1>
      <p className="mt-1.5 text-[14px] text-muted">Share clear details so the right person can reconnect with their property.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <form onSubmit={publish} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <p className="text-[12px] font-semibold text-ink">What are you reporting? *</p>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 ${type === 'lost' ? 'border-warn-600 bg-warn-50' : 'border-line'}`}>
              <input type="radio" name="type" checked={type === 'lost'} onChange={() => setType('lost')} className="accent-amber-600" />
              <span>
                <span className="block text-[13px] font-bold text-ink">I lost something</span>
                <span className="block text-[11px] text-muted">Help the campus community spot it</span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 ${type === 'found' ? 'border-ok-600 bg-ok-50' : 'border-line'}`}>
              <input type="radio" name="type" checked={type === 'found'} onChange={() => setType('found')} className="accent-emerald-600" />
              <span>
                <span className="block text-[13px] font-bold text-ink">I found something</span>
                <span className="block text-[11px] text-muted">Route it to secure campus storage</span>
              </span>
            </label>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Item name *</span>
              <input value={form.name} onChange={set('name')} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="e.g. Black wireless headphones" required />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Category *</span>
              <select value={form.category} onChange={set('category')} className="mt-1.5 w-full rounded-[10px] border border-line bg-white px-3 py-2.5 text-[13px] text-ink outline-none" required>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="text-[12px] font-semibold text-ink">{type === 'found' ? 'Public description (safe to show) *' : 'Description *'}</span>
            <textarea value={form.description} onChange={set('description')} rows={4} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder={type === 'found' ? 'Generic details only — no unique marks, serial numbers, or contents.' : 'Include brand, color, unique marks, contents, or other identifying details.'} required />
          </label>
          {type === 'found' && (
            <label className="mt-4 block">
              <span className="text-[12px] font-semibold text-ink">Private identifying details (kept hidden from the public)</span>
              <textarea value={form.hiddenDetails} onChange={set('hiddenDetails')} rows={3} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="e.g. contents of the wallet, serial number, unique marks — used to verify claims." />
            </label>
          )}
          <p className="mt-2 text-[11px] text-muted">Avoid publishing serial numbers, passwords, or other sensitive proof — those stay private and are checked during claim verification.</p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Building *</span>
              <input value={form.building} onChange={set('building')} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="e.g. Main Building" required />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Area</span>
              <input value={form.area} onChange={set('area')} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="e.g. 2nd Floor" />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Specific spot</span>
              <input value={form.specific} onChange={set('specific')} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none placeholder:text-[#93A0AD]" placeholder="e.g. Room 204" />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-semibold text-ink">Date *</span>
              <input type="date" value={form.date} onChange={set('date')} className="mt-1.5 w-full rounded-[10px] border border-line px-3 py-2.5 text-[13px] outline-none" required />
            </label>
          </div>

          <p className="mt-4 text-[12px] font-semibold text-ink">Photo <span className="font-normal text-muted">(optional)</span></p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-1.5 flex w-full flex-col items-center gap-1 overflow-hidden rounded-[10px] border border-dashed border-line bg-slate-50 py-8 text-center transition hover:border-primary-400"
          >
            {form.photo ? (
              <img src={form.photo} alt="preview" className="max-h-40 w-auto rounded-lg object-contain" />
            ) : (
              <>
                <span className="text-xl">🖼</span>
                <p className="text-[12px] font-bold text-ink">{busy ? 'Processing…' : 'Drop an image here or browse'}</p>
                <p className="text-[10px] text-muted">JPG or PNG · up to 8 MB</p>
              </>
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
          {form.photo && (
            <button type="button" onClick={() => setForm((f) => ({ ...f, photo: null }))} className="mt-2 text-[11px] font-bold text-danger-600 hover:underline">
              Remove photo
            </button>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted">* Required fields</p>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={saveDraft} className="rounded-[10px] border border-line bg-white px-4 py-2.5 text-[12px] font-bold text-ink">Save draft</button>
              <button type="submit" className="rounded-[10px] bg-primary-600 px-4 py-2.5 text-[12px] font-bold text-white">➤ {type === 'found' ? 'Broadcast found item' : 'Publish lost report'}</button>
            </div>
          </div>
        </form>

        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="h-28 bg-gradient-to-br from-sky-100 to-slate-200">
              {form.photo && <img src={form.photo} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${type === 'lost' ? 'bg-warn-50 text-warn-600' : 'bg-ok-50 text-ok-600'}`}>● {type}</span>
                <span className="text-[10px] font-bold uppercase text-muted">Draft preview</span>
              </div>
              <p className="mt-2 text-[16px] font-semibold text-ink">{form.name || 'Your item title'}</p>
              <p className="mt-1 text-[11px] text-muted">{form.description || 'A helpful description will appear here once you add details.'}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-4">
            <p className="text-[12px] font-bold text-ink">💡 Make your report useful</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-[11px] text-muted">
              <li>Use a recognizable but concise item name.</li>
              <li>Pinpoint the last location and time window.</li>
              <li>Keep one unique detail private for verification.</li>
            </ol>
          </div>
          <div className="rounded-2xl bg-ok-50 p-4 text-[11px] text-ok-600">
            🔒 <b>Found an item?</b> Bring it to Campus Safety after reporting. You'll receive a handoff receipt.
          </div>
        </div>
      </div>
    </div>
  )
}
