import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'

/** Rounded search field with the blue circular submit button from the design. */
export default function HeroSearch({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search for items, locations or descriptions...',
  label = 'Search items',
}) {
  const [inner, setInner] = useState('')
  const controlled = value !== undefined
  const text = controlled ? value : inner

  function submit(e) {
    e.preventDefault()
    const term = text.trim()
    if (onSubmit) onSubmit(term)
    else if (onChange) onChange(term)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-[0_18px_35px_-20px_rgba(2,12,40,0.8)] sm:pl-5"
    >
      <Search size={17} className="shrink-0 text-slate-400" />
      <input
        value={text}
        onChange={(e) => (controlled ? onChange(e.target.value) : setInner(e.target.value))}
        placeholder={placeholder}
        aria-label={label}
        className="h-9 min-w-0 flex-1 bg-transparent text-[12.5px] text-ink outline-none placeholder:text-slate-400 sm:text-[13px]"
      />
      <button
        type="submit"
        aria-label="Search"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 active:scale-95"
      >
        <ArrowRight size={16} />
      </button>
    </form>
  )
}
