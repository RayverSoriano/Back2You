import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { uid } from '../utils/helpers'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    clearTimeout(timers.current[id])
    delete timers.current[id]
  }, [])

  const push = useCallback(
    (message, type = 'info') => {
      const id = uid('toast')
      setToasts((prev) => [...prev, { id, message, type }])
      timers.current[id] = setTimeout(() => remove(id), 4500)
    },
    [remove],
  )

  return (
    <ToastContext.Provider value={{ push, toasts, remove }}>
      {children}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

export function ToastViewport() {
  const { toasts, remove } = useToast()
  if (!toasts.length) return null
  const styles = {
    success: 'bg-emerald-600',
    error: 'bg-red-600',
    info: 'bg-slate-800',
  }
  return (
    <div className="fixed bottom-4 left-1/2 z-[80] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => remove(t.id)}
          className={`${styles[t.type] || styles.info} flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-white shadow-lg`}
        >
          <span>{t.message}</span>
          <span className="text-white/70">âœ•</span>
        </button>
      ))}
    </div>
  )
}
