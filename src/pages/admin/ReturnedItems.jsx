import { useData } from '../../context/DataContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'

export default function ReturnedItems() {
  const { items, claims, users } = useData()

  const returned = items
    .filter((i) => i.status === 'returned')
    .sort((a, b) => new Date(b.returnedAt || b.createdAt) - new Date(a.returnedAt || a.createdAt))

  // Group linked lost+found reports (a matched pair) into a single case,
  // so one handed-back item is one record — not two.
  const seen = new Set()
  const cases = []
  for (const it of returned) {
    if (seen.has(it.id)) continue
    const partner = it.matchedWith ? items.find((i) => i.id === it.matchedWith) : null
    if (partner && partner.status === 'returned') {
      const found = it.type === 'found' ? it : partner
      const lost = it.type === 'lost' ? it : partner
      cases.push({ key: `${lost.id}-${found.id}`, found, lost, primary: found })
      seen.add(lost.id)
      seen.add(found.id)
    } else {
      cases.push({ key: String(it.id), found: it.type === 'found' ? it : null, lost: it.type === 'lost' ? it : null, primary: it })
      seen.add(it.id)
    }
  }

  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary-600">Custody Closed</p>
      <h1 className="mt-1.5 text-[26px] leading-8 text-ink sm:text-[30px] sm:leading-9">Returned items</h1>
      <p className="mt-1.5 text-[14px] text-muted">Items that have been verified and handed back to their owners. Matched lost/found reports are filed as one case — kept for records, out of the active queue.</p>

      {cases.length === 0 ? (
        <div className="mt-5"><EmptyState title="No returned items yet" hint="Once an item is released at the release desk, it will be listed here." /></div>
      ) : (
        <div className="mt-5 space-y-3">
          {cases.map((c) => {
            const it = c.primary
            const claim = claims.find((cl) => cl.itemId === it.id && cl.status === 'returned')
            const claimant = users.find((u) => u.id === claim?.claimantId)
            const reporter = users.find((u) => u.id === it.reportedBy)
            return (
              <div key={c.key} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-ink">{it.name}</p>
                    <p className="text-[11px] text-muted">{it.category} · {it.location} · {it.ref}</p>
                  </div>
                  <StatusBadge status={it.status} />
                </div>

                {c.found && c.lost ? (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-warn-50 p-2.5 text-[11px] text-warn-600">
                      <b>Lost report:</b> {c.lost.name} · {c.lost.ref}
                    </div>
                    <div className="rounded-xl bg-ok-50 p-2.5 text-[11px] text-ok-600">
                      <b>Found report:</b> {c.found.name} · {c.found.ref}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">📌 {it.type} report</p>
                )}

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-muted sm:grid-cols-4">
                  <span>🙋 Reporter: <b className="text-ink">{reporter?.name || '—'}</b></span>
                  <span>✅ Claimant: <b className="text-ink">{claimant?.name || '—'}</b></span>
                  <span>🕒 Returned: <b className="text-ink">{it.returnedAt ? timeAgo(it.returnedAt) : '—'}</b></span>
                  <span>{c.found && c.lost ? '🔗 One matched case' : '📄 Single report'}</span>
                </div>
                {claim?.receivedBy && (
                  <p className="mt-2 text-[11px] text-muted">Released by admin · received by <b className="text-ink">{claim.receivedBy}</b> · {formatDateTime(claim.releasedAt)}</p>
                )}
                {it.history?.length > 0 && (
                  <details className="mt-2 text-[11px] text-muted">
                    <summary className="cursor-pointer font-bold text-primary-600">Activity history</summary>
                    <ul className="mt-1 space-y-0.5">
                      {it.history.map((h, i) => (
                        <li key={i}>· {formatDateTime(h.at)} — {h.text}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
