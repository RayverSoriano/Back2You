import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  LifeBuoy,
  RotateCcw,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../utils/helpers'
import Modal from '../../components/common/Modal'
import {
  Button,
  PageHeader,
  SearchField,
  StatCard,
  StatusPill,
  TableShell,
  td,
  th,
} from '../../components/admin/AdminUI'

const TABS = [
  ['all', 'All'],
  ['open', 'Open'],
  ['in-progress', 'In progress'],
  ['resolved', 'Resolved'],
]

const CATEGORY_TONE = {
  'Portal bug': 'bg-violet-50 text-violet-600',
  'Item or claim': 'bg-sky-50 text-sky-600',
  'Account access': 'bg-amber-50 text-amber-600',
  'Pickup / release': 'bg-emerald-50 text-emerald-600',
  Notifications: 'bg-primary-50 text-primary-600',
  Other: 'bg-slate-100 text-slate-500',
}

function initialsOf(name) {
  return (name || 'S')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function SupportReports() {
  const { user } = useAuth()
  const { problemReports, updateProblemReport } = useData()
  const { push } = useToast()
  const [filter, setFilter] = useState('open')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const reports = useMemo(
    () => [...problemReports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [problemReports],
  )

  const count = (key) =>
    key === 'all' ? reports.length : reports.filter((r) => r.status === key).length

  const list = useMemo(
    () =>
      reports
        .filter((r) => (filter === 'all' ? true : r.status === filter))
        .filter((r) => {
          if (!query.trim()) return true
          const k = query.toLowerCase()
          return [r.name, r.email, r.studentId, r.category, r.message, r.page, r.id]
            .join(' ')
            .toLowerCase()
            .includes(k)
        }),
    [reports, filter, query],
  )

  function update(report, status) {
    updateProblemReport(report.id, { status, note: report.note }, user?.id)
    push(
      status === 'resolved'
        ? 'Report marked resolved. The student has been notified.'
        : status === 'in-progress'
          ? 'Report moved to in progress.'
          : 'Report reopened.',
      'success',
    )
    setSelected(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Support Reports"
        subtitle="Problems and requests submitted by students through Help & Support."
      >
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10.5px] font-bold text-amber-600">
          {count('open')} open
        </span>
      </PageHeader>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={LifeBuoy}
          label="Open reports"
          value={count('open')}
          delta={count('open') ? 'Needs review' : 'All clear'}
          deltaTone={count('open') ? 'red' : 'emerald'}
          tone="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={Clock}
          label="In progress"
          value={count('in-progress')}
          tone="bg-sky-50 text-sky-600"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved"
          value={count('resolved')}
          tone="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${
              filter === key
                ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/25'
                : 'border border-line bg-white text-slate-500 hover:text-ink'
            }`}
          >
            {label} ({count(key)})
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search student, category or message…"
        />
        <span className="text-[10.5px] text-muted">
          <b className="text-ink">{list.length}</b> report{list.length === 1 ? '' : 's'}
        </span>
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Inbox className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">
            No {filter === 'all' ? '' : TABS.find(([key]) => key === filter)?.[1].toLowerCase()} reports
          </p>
          <p className="text-[11px] text-muted">
            Problem reports submitted through Help &amp; Support will appear here.
          </p>
        </div>
      ) : (
        <TableShell>
          <table className="w-full min-w-[860px]">
            <thead className="bg-[#F8FAFF]">
              <tr>
                <th className={th}>#</th>
                <th className={th}>Student</th>
                <th className={th}>Category</th>
                <th className={th}>Problem</th>
                <th className={th}>Submitted</th>
                <th className={th}>Status</th>
                <th className={th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {list.map((report, i) => (
                <tr key={report.id} className="border-t border-line/70 transition hover:bg-primary-50/30">
                  <td className={td}>{String(i + 1).padStart(2, '0')}</td>
                  <td className={td}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-50 text-[10px] font-bold text-primary-700">
                        {initialsOf(report.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-semibold text-ink">{report.name}</p>
                        <p className="truncate text-[10px] text-muted">
                          {report.studentId || report.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[9.5px] font-semibold ${
                        CATEGORY_TONE[report.category] || CATEGORY_TONE.Other
                      }`}
                    >
                      {report.category}
                    </span>
                  </td>
                  <td className={td}>
                    <p className="max-w-[260px] truncate text-[11px] text-ink">{report.message}</p>
                  </td>
                  <td className={td}>{formatDateTime(report.createdAt)}</td>
                  <td className={td}>
                    <StatusPill status={report.status} />
                  </td>
                  <td className={td}>
                    <button
                      type="button"
                      onClick={() => setSelected(report)}
                      aria-label={`Review support report from ${report.name}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-white text-primary-600 transition hover:bg-primary-50"
                    >
                      <Eye size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      {selected && (
        <ReportReview
          key={`${selected.id}-${selected.status}`}
          report={selected}
          onClose={() => setSelected(null)}
          onUpdate={update}
        />
      )}
    </div>
  )
}

function ReportReview({ report, onClose, onUpdate }) {
  const [note, setNote] = useState(report.note || '')

  return (
    <Modal open onClose={onClose} title="Support report" wide>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={report.status} />
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              CATEGORY_TONE[report.category] || CATEGORY_TONE.Other
            }`}
          >
            {report.category}
          </span>
          <span className="text-[10px] text-muted">{formatDateTime(report.createdAt)}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">Student</p>
            <p className="mt-1 text-[12px] font-semibold text-ink">{report.name}</p>
            <p className="text-[10px] leading-relaxed text-muted">
              {report.studentId || 'No student ID'} · {report.email}
            </p>
          </div>
          <div className="rounded-xl border border-line p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">Reported from</p>
            <p className="mt-1 truncate text-[11.5px] font-semibold text-ink">
              {report.page || 'Page not recorded'}
            </p>
            <p className="text-[10px] text-muted">Report ID {report.id}</p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3.5">
          <p className="text-[9.5px] font-bold uppercase tracking-wide text-muted">Problem</p>
          <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-ink">
            {report.message}
          </p>
        </div>

        <label className="block">
          <span className="text-[11px] font-semibold text-ink">Admin note / reply (optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="e.g. Asked the student to bring the item to the desk."
            className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-2.5 text-[12px] outline-none focus:border-primary-400"
          />
        </label>

        <div className="flex flex-wrap justify-end gap-2">
          {report.status !== 'resolved' ? (
            <>
              {report.status === 'open' && (
                <Button
                  variant="soft"
                  onClick={() => onUpdate({ ...report, note: note.trim() }, 'in-progress')}
                >
                  <Clock size={13} /> Mark in progress
                </Button>
              )}
              <Button onClick={() => onUpdate({ ...report, note: note.trim() }, 'resolved')}>
                <CheckCircle2 size={13} /> Mark resolved
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              onClick={() => onUpdate({ ...report, note: note.trim() }, 'open')}
            >
              <RotateCcw size={13} /> Reopen report
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}
