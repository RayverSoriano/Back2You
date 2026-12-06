import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'

export default function MatchCenter() {
  const { items, suggestMatches, matchItems, dismissMatch, unlinkItem } = useData()
  const { push } = useToast()
  const pairs = suggestMatches()
  const allMatched = items.filter((i) => i.type === 'found' && i.matchedWith)
  const activePairs = allMatched.filter((f) => f.status !== 'returned')
  const returnedPairs = allMatched.filter((f) => f.status === 'returned')

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Lost ↔ Found</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Match center</h1>
      <p className="mt-1.5 text-[14px] text-muted">The system suggests possible matches. Confirm to link the reports — students get notified.</p>

      <p className="mt-6 text-[13px] font-bold text-ink">Suggested matches ({pairs.length})</p>
      {pairs.length === 0 ? (
        <div className="mt-3"><EmptyState title="No suggested matches" hint="New lost/found pairs with similar details will appear here." /></div>
      ) : (
        <div className="mt-3 space-y-3">
          {pairs.map(({ lost, found, score }) => (
            <div key={`${lost.id}-${found.id}`} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-600">Possible match — {score}%</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => { matchItems(lost.id, found.id); push('Reports matched. Both reporters were notified.', 'success') }}
                    className="rounded-lg bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-white"
                  >
                    ✓ Confirm match
                  </button>
                  <button
                    onClick={() => { dismissMatch(lost.id, found.id); push('Suggestion dismissed.', 'info') }}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-ink"
                  >
                    ✕ Not a match
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[10px] font-bold uppercase text-warn-600">Lost</p>
                  <p className="text-[13px] font-semibold text-ink">{lost.name}</p>
                  <p className="text-[11px] text-muted">{lost.category} · {lost.location} · {lost.date}</p>
                  <p className="mt-1 text-[11px] text-muted">{lost.ref}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[10px] font-bold uppercase text-ok-600">Found</p>
                  <p className="text-[13px] font-semibold text-ink">{found.name}</p>
                  <p className="text-[11px] text-muted">{found.category} · {found.location} · {found.date}</p>
                  <p className="mt-1 text-[11px] text-muted">{found.ref}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-8 text-[13px] font-bold text-ink">Confirmed matches ({activePairs.length})</p>
      <div className="mt-3 space-y-3">
        {activePairs.length === 0 && <p className="text-[12px] text-muted">No active confirmed matches.</p>}
        {activePairs.map((found) => {
          const lost = items.find((i) => i.id === found.matchedWith)
          return (
            <div key={found.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white p-4">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-ink">{lost?.name} ↔ {found.name}</p>
                <p className="text-[11px] text-muted">{lost?.ref} ↔ {found.ref}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={found.status} />
                <button onClick={() => { unlinkItem(found.id); push('Match unlinked.', 'info') }} className="rounded-lg bg-danger-50 px-3 py-1.5 text-[11px] font-bold text-danger-600">Unlink</button>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-8 text-[13px] font-bold text-ink">Returned matches ({returnedPairs.length})</p>
      <p className="mt-1 text-[11px] text-muted">Matched reports that were resolved and handed back — kept here as custody history.</p>
      <div className="mt-3 space-y-3">
        {returnedPairs.length === 0 && <p className="text-[12px] text-muted">No returned matched items yet.</p>}
        {returnedPairs.map((found) => {
          const lost = items.find((i) => i.id === found.matchedWith)
          return (
            <div key={found.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white p-4 opacity-90">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-ink">{lost?.name} ↔ {found.name}</p>
                <p className="text-[11px] text-muted">{lost?.ref} ↔ {found.ref}{found.returnedAt ? ` · returned ${new Date(found.returnedAt).toLocaleDateString()}` : ''}</p>
              </div>
              <StatusBadge status={found.status} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
