import { Fragment, useMemo, useState } from 'react'
import { ArchiveRestore, ChevronDown, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import {
  AdminThumb,
  Card,
  PageHeader,
  SearchField,
  StatCard,
  StatusPill,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

export default function ReturnedItems() {
  const { items, claims, users } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)

  const returned = items
    .filter((i) => i.status === 'returned')
    .sort((a, b) => new Date(b.returnedAt || b.createdAt) - new Date(a.returnedAt || a.createdAt))

  // Group linked lost+found reports (a matched pair) into a single case,
  // so one handed-back item is one record — not two.
  const cases = useMemo(() => {
    const seen = new Set()
    const out = []
    for (const it of returned) {
      if (seen.has(it.id)) continue
      const partner = it.matchedWith ? items.find((i) => i.id === it.matchedWith) : null
      if (partner && partner.status === 'returned') {
        const found = it.type === 'found' ? it : partner
        const lost = it.type === 'lost' ? it : partner
        out.push({ key: `${lost.id}-${found.id}`, found, lost, primary: found })
        seen.add(lost.id)
        seen.add(found.id)
      } else {
        out.push({
          key: String(it.id),
          found: it.type === 'found' ? it : null,
          lost: it.type === 'lost' ? it : null,
          primary: it,
        })
        seen.add(it.id)
      }
    }
    return out
  }, [items, returned])

  const filtered = cases.filter((c) => {
    if (!query.trim()) return true
    const k = query.toLowerCase()
    return [c.primary.name, c.primary.ref, c.primary.location, c.primary.category].join(' ').toLowerCase().includes(k)
  })

  return (
    <div className="space-y-5">
      <PageHeader
        title="Returned Items"
        subtitle="Items verified and handed back to their owners. Matched pairs are filed as one case."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={ArchiveRestore} label="Returned cases" value={cases.length} tone="bg-primary-50 text-primary-600" />
        <StatCard
          icon={ArchiveRestore}
          label="Matched pairs"
          value={cases.filter((c) => c.found && c.lost).length}
          tone="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          icon={ArchiveRestore}
          label="Last return"
          value={returned[0]?.returnedAt ? timeAgo(returned[0].returnedAt) : '—'}
          tone="bg-violet-50 text-violet-600"
        />
      </div>

      <SearchField value={query} onChange={setQuery} placeholder="Search returned item, reference or location…" />

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Search className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">No returned items yet</p>
          <p className="text-[11px] text-muted">Once an item is released at the release desk it will appear here.</p>
        </div>
      ) : (
        <TableShell>
          <table className="w-full min-w-[760px]">
            <thead className="bg-[#F8FAFF]">
              <tr>
                <th className={th}>Item</th>
                <th className={th}>Type</th>
                <th className={th}>Reporter</th>
                <th className={th}>Claimant</th>
                <th className={th}>Returned</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const it = c.primary
                const claim = claims.find((cl) => cl.itemId === it.id && cl.status === 'returned')
                const claimant = users.find((u) => u.id === claim?.claimantId)
                const reporter = users.find((u) => u.id === it.reportedBy)
                const expanded = open === c.key

                return (
                  <Fragment key={c.key}>
                    <tr className="border-t border-line/70 transition hover:bg-primary-50/30">
                      <td className={td}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <AdminThumb item={it} className="h-9 w-9 rounded-lg" />
                          <div className="min-w-0">
                            <p className="truncate text-[11.5px] font-semibold text-ink">{it.name}</p>
                            <p className="truncate text-[9.5px] text-muted">{it.ref} · {it.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className={td}><StatusPill status="returned" /></td>
                      <td className={td}>{reporter?.name || '—'}</td>
                      <td className={td}>{claimant?.name || '—'}</td>
                      <td className={td}>{it.returnedAt ? timeAgo(it.returnedAt) : '—'}</td>
                      <td className={td}>
                        <button
                          type="button"
                          onClick={() => setOpen(expanded ? null : c.key)}
                         aria-label="Toggle case details"
                          className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                        >
                          <ChevronDown size={13} className={expanded ? 'rotate-180' : ''} />
                        </button>
                      </td>
                    </tr>

                    {expanded && (
                      <tr className="border-t border-line/60 bg-slate-50/60">
                        <td colSpan={6} className="px-4 py-3">
                          <div className="grid grid-cols-1 gap-3 text-[10.5px] text-muted sm:grid-cols-2">
                            <div className="space-y-1">
                              <p><b className="text-ink">Location:</b> {it.location}</p>
                              <p><b className="text-ink">Case:</b> {c.found && c.lost ? 'Matched lost/found pair' : 'Single report'}</p>
                              {c.found && c.lost && (
                                <p><b className="text-ink">References:</b> {c.lost.ref} ↔ {c.found.ref}</p>
                              )}
                              {claim?.receivedBy && (
                                <p>
                                  <b className="text-ink">Received by:</b> {claim.receivedBy} ·{' '}
                                  {formatDateTime(claim.releasedAt)}
                                </p>
                              )}
                            </div>
                            <div>
                              <p className="mb-1 font-bold text-ink">Activity history</p>
                              {it.history?.length ? (
                                <ul className="space-y-0.5">
                                  {it.history.map((h, i) => (
                                    <li key={i}>· {formatDateTime(h.at)} — {h.text}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p>No history recorded.</p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </TableShell>
      )}

      <Card className="border-primary-100 bg-primary-50/40">
        <p className="text-[11px] leading-relaxed text-primary-800">
          Returned cases are kept out of the active queue. They stay searchable here for custody
          records and dispute resolution.
        </p>
      </Card>
    </div>
  )
}
