import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Upload,
  ImagePlus,
  Trash2,
  PackageCheck,
  PackageSearch,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { CATEGORIES, processPhoto, notifyBrowser } from '../../utils/helpers'
import Field, { TextInput, SelectInput, TextArea } from '../common/Field'

export default function ReportForm({ initialType = 'found' }) {
  const { user } = useAuth()
  const { addItem } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const fileRef = useRef(null)

  const [type, setType] = useState(initialType)
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    location: '',
    date: new Date().toISOString().slice(0, 10),
    photo: null,
  })
  const [busy, setBusy] = useState(false)

  function set(k) {
    return (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  }

  async function onPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      push('Please choose an image file.', 'error')
      return
    }
    setBusy(true)
    try {
      const dataUrl = await processPhoto(file)
      setForm((f) => ({ ...f, photo: dataUrl }))
      push('Photo attached.', 'success')
    } catch {
      push('Could not read that image.', 'error')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.category || !form.description.trim() || !form.location.trim()) {
      push('Please fill in all required fields.', 'error')
      return
    }
    const base = {
      type,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim(),
      date: form.date,
      photo: form.photo,
      status: 'pending',
      reportedBy: user?.id,
      matchedWith: null,
    }
    const item =
      type === 'found'
        ? {
            ...base,
            foundReportedAt: new Date().toISOString(),
          }
        : base
    addItem(item)
    notifyBrowser(
      'New item reported',
      `${type === 'found' ? 'Found' : 'Lost'}: ${item.name}`,
    )
    push(
      type === 'found'
        ? 'Found item broadcast. Other students are now notified.'
        : 'Lost item report saved.',
      'success',
    )
    navigate('/app/student/my-items', { replace: false })
  }

  const tabs = [
    { key: 'found', label: 'Report found item', icon: PackageCheck },
    { key: 'lost', label: 'Report lost item', icon: PackageSearch },
  ]

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Report an item</h1>
        <p className="text-sm text-slate-500">
          Snapshot it and describe it â€” students can instantly view and claim found items.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setType(key)}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              type === key
                ? 'bg-primary-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Field label="Photo of the item">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-32 w-32 shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400 transition hover:border-primary-400 hover:text-primary-500"
            >
              {form.photo ? (
                <img src={form.photo} alt="preview" className="h-full w-full object-cover" />
              ) : (
                <>
                  <ImagePlus size={22} />
                  <span className="text-[11px] font-medium">{busy ? 'Processingâ€¦' : 'Upload'}</span>
                </>
              )}
            </button>
            {form.photo ? (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, photo: null }))}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} /> Remove photo
              </button>
            ) : (
              <p className="text-xs leading-relaxed text-slate-400">
                Whatever is on the card gets shown to everyone on campus. A clear shot helps the
                owner recognize it instantly.
              </p>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
          </div>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Item name">
              <TextInput value={form.name} onChange={set('name')} placeholder="e.g. Black wallet" required />
            </Field>
          </div>
          <Field label="Category">
            <SelectInput value={form.category} onChange={set('category')} required>
              <option value="">Selectâ€¦</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label={type === 'lost' ? 'Last seen / last used' : 'Location'}>
            <TextInput
              value={form.location}
              onChange={set('location')}
              placeholder={type === 'lost' ? 'e.g. Canteen â€” last used during lunch' : 'e.g. Library 2nd floor â€” found here'}
              required
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <TextArea
                value={form.description}
                onChange={set('description')}
                placeholder="Color, brand, markings, contentsâ€¦"
                required
              />
            </Field>
          </div>
          <Field label="Date">
            <TextInput type="date" value={form.date} onChange={set('date')} required />
          </Field>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-primary-700"
        >
          <Upload size={15} /> {type === 'found' ? 'Broadcast found item' : 'Save lost item'}
        </button>
      </form>
    </div>
  )
}
