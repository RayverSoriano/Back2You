import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight, Check, CheckCircle2, Sparkles, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils/helpers'
import { hideOnError, photoForItem } from '../../utils/photos'
import { categoryIcon } from '../../components/common/ItemCard'
import {
  AdminThumb,
  Button,
  Card,
  PageHeader,
  StatusPill,
} from '../../components/admin/AdminUI'

function MiniItem({ item }) {
  const photo = photoForItem(item)
  const Icon = categoryIcon(item.category)
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary-50 to-primary-100">
        <Icon className="absolute inset-0 m-auto h-4 w-4 text-primary-300" />
        {photo && <img src={photo} alt="" onError={hideOnError} className="relative h-full w-full object-cover" />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11.5px] font-semibold text-ink">{item.name}</p>
        <p className="truncate text-[9.5px] text-muted">
          {formatDate(item.createdAt)} · {item.category}
        </p>
        <p className="truncate text-[9px] font-medium text-primary-600">{item.ref}</p>
      </div>
    </div>
  )
}

export default function MatchCenter() {
  const { items, suggestMatches, matchItems, dismissMatch, unlinkItem } = useData()
  const { push } = useToast()

  const pairs = suggestMatches()
  const lostItems = useMemo(
    () =>
      items
        .filter((i) => i.type === 'lost' && !i.matchedWith && !['returned', 'archived', 'rejected', 'unclaimed'].includes(i.status))
        .slice(0, 4),
    [items],
  )
  const foundItems = useMemo(
    () =>
      items
        .filter(
          (i) =>
            i.type === 'found' &&
            !i.matchedWith &&
            i.itemReceived !== false &&
            !['returned', 'archived', 'rejected', 'unclaimed', 'pending'].includes(i.status),
        )
        .slice(0, 4),
    [items],
  )

  const allMatched = items.filter((i) => i.type === 'found' && i.matchedWith)
  const activePairs = allMatched.filter((f) => f.status !== 'returned')
  const returnedPairs = allMatched.filter((f) => f.status === 'returned')

  return (
    <div className="space-y-5">
      <PageHeader
        title="Match Center"
        subtitle="Find possible matches between lost and found items."
      />

      {pairs.length > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-primary-50 px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
              <Check size={16} />
            </span>
            <div>
              <p className="text-[12px] font-bold text-emerald-800">Possible Match Found!</p>
              <p className="text-[10.5px] text-emerald-700">
                {pairs[0].lost.name} (Lost) ↔ {pairs[0].found.name} (Found)
              </p>
            </div>
          </div>
          <a
            href="#suggested"
            className="rounded-full bg-emerald-600 px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
          >
            Review Match
          </a>
        </div>
      )}

      <div className="relative grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padded={false}>
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-4 w-[3px] rounded-full bg-sky-500" />
              <p className="text-[12.5px] font-bold text-ink">Lost Items</p>
            </div>
            <Link to="/app/admin/items" className="text-[10.5px] font-semibold text-primary-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {lostItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-[11px] text-muted">No unmatched lost reports.</p>
            ) : (
              lostItems.map((item) => (
                <div key={item.id} className="px-4 py-3">
                  <MiniItem item={item} />
                </div>
              ))
            )}
          </div>
        </Card>

        <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-primary-600 shadow-sm lg:grid">
          <ArrowLeftRight size={15} />
        </span>

        <Card padded={false}>
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-4 w-[3px] rounded-full bg-emerald-500" />
              <p className="text-[12.5px] font-bold text-ink">Found Items</p>
            </div>
            <Link to="/app/admin/items" className="text-[10.5px] font-semibold text-primary-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {foundItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-[11px] text-muted">No unmatched found items.</p>
            ) : (
              foundItems.map((item) => (
                <div key={item.id} className="px-4 py-3">
                  <MiniItem item={item} />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <section id="suggested" className="scroll-mt-20">
        <div className="flex items-center gap-2">
          <span className="h-[18px] w-[3px] rounded-full bg-primary-600" />
          <h2 className="text-[14px] font-bold text-ink">Suggested matches ({pairs.length})</h2>
        </div>

        {pairs.length === 0 ? (
          <div className="mt-3 flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
            <Sparkles className="h-8 w-8 text-slate-300" />
            <p className="text-[12.5px] font-semibold text-ink">No suggested matches</p>
            <p className="text-[10.5px] text-muted">New lost/found pairs with similar details will appear here.</p>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {pairs.map(({ lost, found, score }) => (
              <Card key={`${lost.id}-${found.id}`} padded={false}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10.5px] font-bold text-violet-700">
                    Possible match — {score}%
                  </span>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        matchItems(lost.id, found.id)
                        push('Reports matched. Both reporters were notified.', 'success')
                      }}
                      className="px-3 py-1.5 text-[10.5px]"
                    >
                      <Check size={12} /> Confirm match
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        dismissMatch(lost.id, found.id)
                        push('Suggestion dismissed.', 'info')
                      }}
                      className="px-3 py-1.5 text-[10.5px]"
                    >
                      <X size={12} /> Not a match
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-sky-50/60 p-3">
                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-sky-600">Lost</p>
                    <div className="flex items-center gap-2.5">
                      <AdminThumb item={lost} className="h-14 w-14 rounded-xl" />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-ink">{lost.name}</p>
                        <p className="truncate text-[10px] text-muted">{lost.location}</p>
                        <p className="text-[9.5px] font-medium text-primary-600">{lost.ref}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50/60 p-3">
                    <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-emerald-600">Found</p>
                    <div className="flex items-center gap-2.5">
                      <AdminThumb item={found} className="h-14 w-14 rounded-xl" />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-ink">{found.name}</p>
                        <p className="truncate text-[10px] text-muted">{found.location}</p>
                        <p className="text-[9.5px] font-medium text-primary-600">{found.ref}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-2">
          <span className="h-[18px] w-[3px] rounded-full bg-emerald-500" />
          <h2 className="text-[14px] font-bold text-ink">Confirmed matches ({activePairs.length})</h2>
        </div>
        <Card padded={false} className="mt-3">
          {activePairs.length === 0 ? (
            <p className="px-4 py-6 text-center text-[11px] text-muted">No active confirmed matches.</p>
          ) : (
            <ul className="divide-y divide-line">
              {activePairs.map((found) => {
                const lost = items.find((i) => i.id === found.matchedWith)
                return (
                  <li key={found.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                        <CheckCircle2 size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-ink">
                          {lost?.name || 'Lost report'} ↔ {found.name}
                        </p>
                        <p className="truncate text-[9.5px] text-muted">
                          {lost?.ref || '—'} ↔ {found.ref}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={found.status} />
                      <Button
                        variant="secondary"
                        className="px-3 py-1.5 text-[10.5px] text-danger-600"
                        onClick={() => {
                          unlinkItem(found.id)
                          push('Match unlinked.', 'info')
                        }}
                      >
                        Unlink
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </section>

      <section>
        <div className="flex items-center gap-2">
          <span className="h-[18px] w-[3px] rounded-full bg-slate-300" />
          <h2 className="text-[14px] font-bold text-ink">Returned matches ({returnedPairs.length})</h2>
        </div>
        <p className="mt-1 text-[10.5px] text-muted">
          Matched reports that were resolved and handed back — kept as custody history.
        </p>
        <Card padded={false} className="mt-2.5">
          {returnedPairs.length === 0 ? (
            <p className="px-4 py-5 text-center text-[11px] text-muted">No returned matched items yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {returnedPairs.map((found) => {
                const lost = items.find((i) => i.id === found.matchedWith)
                return (
                  <li key={found.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                    <p className="min-w-0 truncate text-[11px] text-muted">
                      <b className="text-ink">{lost?.name || 'Lost report'}</b> ↔ {found.name}
                    </p>
                    <StatusPill status={found.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </section>
    </div>
  )
}
