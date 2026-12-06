import { useState } from 'react'
import { ZoomIn } from 'lucide-react'
import Modal from './Modal'

/**
 * Small item photo thumbnail. Falls back to the item's initial when there is no
 * photo, and opens a full-size preview when clicked.
 */
export default function ItemThumb({
  photo,
  name = '',
  size = 'h-12 w-12',
  rounded = 'rounded-lg',
  text = 'text-lg',
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const clickable = Boolean(photo)

  return (
    <>
      <button
        type="button"
        onClick={() => clickable && setOpen(true)}
        title={clickable ? 'View photo' : undefined}
        aria-label={clickable ? `View photo of ${name || 'item'}` : undefined}
        className={`group relative shrink-0 overflow-hidden bg-slate-100 ${size} ${rounded} ${
          clickable ? 'cursor-zoom-in' : 'cursor-default'
        } ${className}`}
      >
        {photo ? (
          <>
            <img src={photo} alt={name} className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/0 text-white opacity-0 transition group-hover:bg-slate-900/40 group-hover:opacity-100">
              <ZoomIn size={16} />
            </span>
          </>
        ) : (
          <span
            className={`flex h-full w-full items-center justify-center font-black text-primary-200 ${text}`}
          >
            {(name || '?').charAt(0).toUpperCase()}
          </span>
        )}
      </button>

      {open && photo && (
        <Modal open onClose={() => setOpen(false)} title={name || 'Item photo'} wide>
          <img
            src={photo}
            alt={name}
            className="mx-auto max-h-[70svh] w-full rounded-xl object-contain"
          />
        </Modal>
      )}
    </>
  )
}

