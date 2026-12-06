export default function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold tracking-wide text-slate-600 uppercase">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

const inputBase =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100'

export function TextInput(props) {
  return <input {...props} className={`${inputBase} ${props.className || ''}`} />
}

export function SelectInput(props) {
  return <select {...props} className={`${inputBase} ${props.className || ''}`} />
}

export function TextArea(props) {
  return <textarea {...props} className={`${inputBase} min-h-[80px] ${props.className || ''}`} />
}
