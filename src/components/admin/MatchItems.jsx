import { useMemo, useState } from 'react'
import { Link2, Unlink, Link as LinkIcon } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import ItemThumb from '../common/ItemThumb'

export default function MatchItems() {
  const { items, matchItems, unlinkItem } = useData()
  const { push } = useToast()
  const [lostId, setLostId] = useState('')
  const [foundId, setFoundId] = useState('')

  const unmatchedLost = useMemo(
    () => items.filter((i) => i.type === 'lost' && i.status !== 'matched' && i.status !== 'returned'),
    [items],
  )
  const unmatchedFound = useMemo(
    () =>
      items.filter(
        (i) => i.type === 'found' && !['matched', 'returned', 'rejected'].includes(i.status),
      ),
    [items],
  )
  const matches = useMemo(
    () =>
      items
        .filter((i) => i.matchedWith)
        .map((i) => ({
          lost: i.type === 'lost' ? i : items.find((x) => x.id === i.matchedWith),
          found: i.type === 'found' ? i : items.find((x) => x.id === i.matchedWith),
        }))
        .filter((m) => m.lost && m.found),
    [items],
  )

  const selectedLost = items.find((i) => String(i.id) === lostId)
  const selectedFound = items.find((i) => String(i.id) === foundId)

  function link() {
    if (!lostId || !foundId) {
      push('Pick both a lost and a found item.', 'error')
      return
    }
    matchItems(Number(lostId), Number(foundId))
    push('Items linked. The owner can now be matched.', 'success')
    setLostId('')
    setFoundId('')
  }

  const select =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Match items</h1>
        <p className="text-sm text-slate-500">
          Manually link a lost report to a found item when you believe they match.
        </p>
      </div>

      <div className="grid grid-cols-1 items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-[1fr_auto_1fr_auto]">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Lost report</span>
          <div className="flex items-center gap-2">
            {selectedLost && (
              <ItemThumb photo={selectedLost.photo} name={selectedLost.name} size="h-11 w-11" text="text-base" />
            )}
            <div className="min-w-0 flex-1">
              <select value={lostId} onChange={(e) => setLostId(e.target.value)} className={select}>
                <option value="">Select lost itemâ€¦</option>
                {unmatchedLost.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} â€” {i.location}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </label>
        <span className="flex items-center justify-center text-slate-400">
          <Link2 size={18} />
        </span>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-slate-600">Found item</span>
          <div className="flex items-center gap-2">
            {selectedFound && (
              <ItemThumb photo={selectedFound.photo} name={selectedFound.name} size="h-11 w-11" text="text-base" />
            )}
            <div className="min-w-0 flex-1">
              <select value={foundId} onChange={(e) => setFoundId(e.target.value)} className={select}>
                <option value="">Select found itemâ€¦</option>
                {unmatchedFound.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} â€” {i.location}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </label>
        <button
          type="button"
          onClick={link}
          disabled={!lostId || !foundId}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-40"
        >
          <LinkIcon size={15} /> Match
        </button>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-700 uppercase">
          Active matches ({matches.length})
        </h2>
        {matches.length === 0 ? (
          <EmptyState title="No matches yet" hint="Link a lost report to a found item above." />
        ) : (
          <div className="space-y-3">
            {matches.map(({ lost, found }, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <ItemThumb photo={lost.photo} name={lost.name} size="h-12 w-12" text="text-base" />
                    <div className="min-w-0">
                      <p className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-slate-900">{lost.name}</span>
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">lost</span>
                      </p>
                      <p className="text-xs text-slate-500">{lost.location} Â· {lost.category}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 self-center text-xs font-semibold text-primary-600">
                    <Link2 size={15} /> matched
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-row-reverse sm:text-right">
                    <ItemThumb photo={found.photo} name={found.name} size="h-12 w-12" text="text-base" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center justify-between gap-2 text-sm sm:justify-end">
                        <span className="font-semibold text-slate-900">{found.name}</span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">found</span>
                      </p>
                      <p className="text-xs text-slate-500">{found.location} Â· {found.category}</p>
                    </div>
                  </div>
                  <div className="self-center">
                    <StatusBadge status={found.status} />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      unlinkItem(lost.id)
                      push('Match removed.', 'success')
                    }}
                    className="flex items-center gap-1.5 self-center rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                  >
                    <Unlink size={13} /> Unlink
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
