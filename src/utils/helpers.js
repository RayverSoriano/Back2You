export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function formatDate(iso) {
  if (!iso) return 'â€”'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'â€”'
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(iso) {
  if (!iso) return 'â€”'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'â€”'
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function timeAgo(iso) {
  if (!iso) return 'â€”'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load image.'))
    img.src = src
  })
}

export async function processPhoto(file, maxSize = 800) {
  const src = await fileToDataURL(file)
  const img = await loadImage(src)
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', 0.75)
}

export const CATEGORIES = [
  'Wallet',
  'Phone',
  'Electronics',
  'ID / Keys',
  'Clothing',
  'Books',
  'Accessories',
  'Bottle / Container',
  'Other',
]

export const STATUS = {
  pending: {
    label: 'Pending',
    badge: 'bg-amber-100 text-amber-700 ring-amber-200',
  },
  approved: {
    label: 'Approved',
    badge: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  },
  available: {
    label: 'Available',
    badge: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  },
  'claim-submitted': {
    label: 'Claim submitted',
    badge: 'bg-sky-100 text-sky-700 ring-sky-200',
  },
  'claim-approved': {
    label: 'Claim approved',
    badge: 'bg-teal-100 text-teal-700 ring-teal-200',
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-red-100 text-red-700 ring-red-200',
  },
  returned: {
    label: 'Returned',
    badge: 'bg-blue-100 text-blue-700 ring-blue-200',
  },
  matched: {
    label: 'Matched',
    badge: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
  },
  claimed: {
    label: 'Claimed',
    badge: 'bg-teal-100 text-teal-700 ring-teal-200',
  },
  unclaimed: {
    label: 'Unclaimed',
    badge: 'bg-orange-100 text-orange-700 ring-orange-200',
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
  'needs-evidence': {
    label: 'Needs evidence',
    badge: 'bg-fuchsia-100 text-fuchsia-700 ring-fuchsia-200',
  },
  archived: {
    label: 'Archived',
    badge: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
}

/** e.g. BTY-2026-00124 */
export function refId(seq) {
  const n = typeof seq === 'number' ? seq : Math.floor(Math.random() * 100000)
  return `BTY-${new Date().getFullYear()}-${String(n).padStart(5, '0')}`
}

/**
 * Naive but explainable lost/found match score, 0–100.
 * Category match is required; name/location/date add weight.
 */
export function scoreMatch(lost, found) {
  if (!lost || !found || lost.type !== 'lost' || found.type !== 'found') return 0
  let score = 0
  if (lost.category === found.category) score += 40
  const la = `${lost.name} ${lost.location} ${lost.description}`.toLowerCase()
  const fa = `${found.name} ${found.location} ${found.description}`.toLowerCase()
  const words = la.split(/[^a-z0-9]+/).filter((w) => w.length > 3)
  const shared = words.filter((w) => fa.includes(w))
  score += Math.min(30, shared.length * 10)
  const locA = lost.location.toLowerCase()
  const locB = found.location.toLowerCase()
  const locWords = locA.split(/[^a-z0-9]+/).filter((w) => w.length > 3)
  if (locWords.some((w) => locB.includes(w))) score += 20
  if (lost.date && found.date) {
    const days = Math.abs(new Date(lost.date) - new Date(found.date)) / 86400000
    if (days <= 1) score += 10
    else if (days <= 3) score += 5
  }
  return Math.min(100, score)
}

export const PROOF_TYPES = [
  'Unique description',
  'Photo of myself with the item',
  'Serial number',
  'Brand / model',
  'Identifying marks',
  'Contents of the item',
  'Purchase receipt',
]

/**
 * Which photo a viewer is allowed to see. Admins always see the real photo;
 * once an item has been returned to its owner, students no longer see the
 * picture (privacy after hand-over).
 */
export function photoForViewer(item, role) {
  if (!item?.photo) return null
  if (role === 'admin') return item.photo
  if (item.status === 'returned') return null
  return item.photo
}

export function notifyBrowser(title, body) {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body })
    } catch {
      /* noop */
    }
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((p) => {
      if (p === 'granted') {
        try {
          new Notification(title, { body })
        } catch {
          /* noop */
        }
      }
    })
  }
}
