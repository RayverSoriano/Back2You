import { useMemo, useState } from 'react'
import { Download, MapPin, Package } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import ActivityChart from '../../components/admin/ActivityChart'
import {
  Button,
  Card,
  PageHeader,
  SelectField,
  StatCard,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

const COLORS = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#94a3b8']

function Donut({ data, total }) {
  const C = 2 * Math.PI * 48
  let offset = 0

  return (
    <div className="relative grid h-44 w-44 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" className="h-44 w-44 -rotate-90">
        <circle cx="60" cy="60" r="48" fill="none" stroke="#eef2f9" strokeWidth="16" />
        {data.map((d) => {
          const dash = total ? (d.value / total) * C : 0
          const el = (
            <circle
              key={d.label}
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke={d.color}
              strokeWidth="16"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
            />
          )
          offset += dash
          return el
        })}
      </svg>
      <div className="absolute text-center">
        <p className="text-[26px] font-bold leading-none tracking-[-0.02em] text-ink">{total}</p>
        <p className="mt-1 text-[9.5px] font-medium text-muted">Total items</p>
      </div>
    </div>
  )
}

export default function Analytics() {
  const { items, claims } = useData()
  const { push } = useToast()
  const [range, setRange] = useState('30')

  const cutoff = useMemo(() => {
    if (range === 'all') return 0
    return Date.now() - Number(range) * 24 * 60 * 60 * 1000
  }, [range])

  const scopedItems = useMemo(
    () => items.filter((i) => new Date(i.createdAt).getTime() >= cutoff),
    [items, cutoff],
  )
  const scopedClaims = useMemo(
    () => claims.filter((c) => new Date(c.claimedAt).getTime() >= cutoff),
    [claims, cutoff],
  )

  const returned = scopedItems.filter((i) => i.status === 'returned').length
  const returnRate = scopedItems.length ? Math.round((returned / scopedItems.length) * 100) : 0

  const categories = useMemo(() => {
    const counts = {}
    scopedItems.forEach((i) => {
      counts[i.category] = (counts[i.category] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], i) => ({ label, value, color: COLORS[i] || COLORS[4] }))
  }, [scopedItems])

  const donutData = useMemo(() => {
    if (categories.length <= 4) return categories
    const top = categories.slice(0, 4)
    const rest = categories.slice(4).reduce((s, c) => s + c.value, 0)
    return [...top, { label: 'Others', value: rest, color: COLORS[4] }]
  }, [categories])

  const chart = useMemo(() => {
    const weeks = []
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - start.getDay() - 7 * 5) // Monday, 6 weeks back

    for (let w = 0; w < 6; w++) {
      const from = new Date(start)
      from.setDate(from.getDate() + w * 7)
      const to = new Date(from)
      to.setDate(to.getDate() + 7)
      const inWeek = (iso) => {
        const t = new Date(iso).getTime()
        return t >= from.getTime() && t < to.getTime()
      }
      weeks.push({
        label: from.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        found: items.filter((i) => i.type === 'found' && inWeek(i.createdAt)).length,
        claimed: claims.filter((c) => c.status === 'returned' && inWeek(c.releasedAt || c.processedAt || c.claimedAt)).length,
      })
    }
    return weeks
  }, [items, claims])

  const topLocations = useMemo(() => {
    const counts = {}
    scopedItems.forEach((i) => {
      const key = (i.location || 'Campus').split(' · ')[0]
      counts[key] = (counts[key] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value]) => ({ label, value }))
  }, [scopedItems])

  function exportCsv() {
    const rows = [
      ['Reference', 'Item', 'Type', 'Category', 'Status', 'Location', 'Reported'],
      ...scopedItems.map((i) => [
        i.ref || i.id,
        i.name,
        i.type,
        i.category,
        i.status,
        i.location,
        i.createdAt,
      ]),
    ]
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'back2you-analytics.csv'
    a.click()
    URL.revokeObjectURL(url)
    push('Analytics report exported.', 'success')
  }

  const maxCategory = Math.max(1, ...categories.map((c) => c.value))

  return (
    <div className="space-y-5">
      <PageHeader title="Reports & Analytics" subtitle="View insights and generate reports.">
        <SelectField
          label="Date range"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          options={[
            { value: '7', label: 'Last 7 days' },
            { value: '30', label: 'This month' },
            { value: '90', label: 'Last 90 days' },
            { value: 'all', label: 'All time' },
          ]}
        />
        <Button icon={Download} onClick={exportCsv}>
          Export
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Package} label="Total Items" value={scopedItems.length} tone="bg-primary-50 text-primary-600" />
        <StatCard
          icon={Package}
          label="Total Claimed"
          value={scopedClaims.length}
          tone="bg-violet-50 text-violet-600"
        />
        <StatCard
          icon={Package}
          label="Return Rate"
          value={`${returnRate}%`}
          delta={`${returned} returned`}
          tone="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[380px_1fr]">
        <Card>
          <p className="text-[13px] font-bold text-ink">Item Categories</p>
          <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row">
            <Donut data={donutData} total={scopedItems.length} />
            <ul className="w-full space-y-2">
              {donutData.map((d) => (
                <li key={d.label} className="flex items-center gap-2 text-[10.5px]">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color }} />
                  <span className="min-w-0 flex-1 truncate text-ink">{d.label}</span>
                  <span className="font-semibold text-muted">
                    {scopedItems.length ? Math.round((d.value / scopedItems.length) * 100) : 0}%
                  </span>
                </li>
              ))}
              {donutData.length === 0 && <li className="text-[10.5px] text-muted">No items in this range.</li>}
            </ul>
          </div>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-bold text-ink">Monthly Activity</p>
              <p className="text-[10px] text-muted">Found reports vs returned items · last 6 weeks</p>
            </div>
          </div>
          <div className="mt-4">
            <ActivityChart data={chart} height={168} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <Card padded={false}>
          <div className="px-4 py-3.5">
            <p className="text-[13px] font-bold text-ink">Category breakdown</p>
            <p className="text-[10px] text-muted">Distribution of reports in the selected range</p>
          </div>
          <TableShell className="rounded-none border-x-0 border-b-0">
            <table className="w-full">
              <thead className="bg-[#F8FAFF]">
                <tr>
                  <th className={th}>Category</th>
                  <th className={th}>Items</th>
                  <th className={th}>Share</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.label} className="border-t border-line/70">
                    <td className={td}>
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                        {c.label}
                      </span>
                    </td>
                    <td className={td}>{c.value}</td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <span
                            className="block h-full rounded-full"
                            style={{
                              width: `${(c.value / maxCategory) * 100}%`,
                              background: c.color,
                            }}
                          />
                        </span>
                        <span className="text-[10px] font-semibold text-ink">
                          {scopedItems.length ? Math.round((c.value / scopedItems.length) * 100) : 0}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
        </Card>

        <Card>
          <p className="text-[13px] font-bold text-ink">Top Locations</p>
          <p className="text-[10px] text-muted">Where items are most often reported</p>
          <ul className="mt-3 space-y-2.5">
            {topLocations.length === 0 && <li className="text-[10.5px] text-muted">No data in this range.</li>}
            {topLocations.map((l, i) => (
              <li key={l.label} className="flex items-center gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-primary-50 text-[9.5px] font-bold text-primary-600">
                  {i + 1}
                </span>
                <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 truncate text-[11px] text-ink">
                  <MapPin size={11} className="shrink-0 text-slate-300" />
                  <span className="truncate">{l.label}</span>
                </span>
                <span className="text-[10.5px] font-semibold text-muted">{l.value}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
