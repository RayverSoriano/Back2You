import { useMemo, useState } from 'react'
import {
  Search,
  ShieldAlert,
  Flag,
  Shield,
  History,
  FilePlus,
  Hand,
  CheckCheck,
  XCircle,
  PackageCheck,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../utils/helpers'
import StatusBadge from '../common/StatusBadge'
import Modal from '../common/Modal'
import EmptyState from '../common/EmptyState'
import ItemThumb from '../common/ItemThumb'
import Field, { TextArea } from '../common/Field'

const RECORD_STATUS = {
  approved: 'Pending',
  returned: 'Released',
  rejected: 'Rejected',
}

export default function ClaimantRecords() {
  const { claims, items, users, flags, removeFlag, addFlag } = useData()
  const { push } = useToast()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [flagging, setFlagging] = useState(null)
  const [viewing, setViewing] = useState(null)

  const records = useMemo(() => {
    const q = query.toLowerCase()
    return claims
      .map((c) => ({
        ...c,
        item: items.find((i) => i.id === c.itemId),
        claimant: users.find((u) => u.id === c.claimantId),
      }))
      .filter((c) => ['approved', 'returned', 'rejected'].includes(c.status))
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) => {
        if (!q) return true
        return `${c.claimant?.name} ${c.claimant?.studentId} ${c.claimant?.email}`
          .toLowerCase()
          .includes(q)
      })
      .sort((a, b) => new Date(b.claimedAt) - new Date(a.claimedAt))
  }, [claims, items, users, query, statusFilter])

  const flaggedUsers = useMemo(
    () =>
      flags.map((f) => ({ ...f, user: users.find((u) => u.id === f.userId) })).filter((f) => f.user),
    [flags, users],
  )

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'returned', label: 'Released' },
    { key: 'approved', label: 'Pending' },
    { key: 'rejected', label: 'Rejected' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Claimant records</h1>
        <p className="text-sm text-slate-500">
          Every approved or released claim is logged here. Search by name or student ID.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-56 flex-1">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, student ID or emailâ€¦"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-primary-500 focus:bg-white"
          />
        </div>
        <div className="flex gap-1.5">
          {tabs.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                statusFilter === key
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {records.length === 0 ? (
        <EmptyState title="No matching records" hint="Approved or released claims will show up here." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Claimant</th>
                  <th className="px-4 py-3">Item claimed</th>
                  <th className="px-4 py-3">Date &amp; time</th>
                  <th className="px-4 py-3">Proof</th>
                  <th className="px-4 py-3">Processed by</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((c) => (
                  <tr key={c.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{c.claimant?.name || 'Unknown'}</p>
                      <p className="text-xs text-slate-500">
                        {c.claimant?.studentId || 'â€”'} Â· {c.claimant?.course || 'â€”'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {c.claimant?.contact || 'â€”'} Â· {c.claimant?.email || 'â€”'}
                      </p>
                      {flags.some((f) => f.userId === c.claimantId) && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          <Flag size={10} /> False claimant
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <ItemThumb photo={c.item?.photo} name={c.item?.name} size="h-10 w-10" text="text-sm" />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800">{c.item?.name || 'Deleted item'}</p>
                          <p className="text-xs text-slate-400">
                            {c.item?.category || 'â€”'} Â· {c.item?.location || 'â€”'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>Claimed: {formatDateTime(c.claimedAt)}</p>
                      {c.processedAt && <p>Processed: {formatDateTime(c.processedAt)}</p>}
                      {c.releasedAt && <p>Released: {formatDateTime(c.releasedAt)}</p>}
                    </td>
                    <td className="max-w-56 px-4 py-3 text-xs text-slate-600">
                      <p className="line-clamp-3">{c.proof}</p>
                      {c.notes && <p className="mt-1 text-slate-400">Note: {c.notes}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {users.find((u) => u.id === c.processedBy)?.name || 'â€”'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                      <p className="mt-1 text-[11px] font-medium text-slate-400">
                        {RECORD_STATUS[c.status]}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(c)}
                          className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          <History size={12} /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => setFlagging(c.claimant)}
                          className="flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-200"
                        >
                          <Flag size={12} /> Flag
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wide text-slate-700 uppercase">
          <ShieldAlert size={15} className="text-red-500" /> Flagged students ({flaggedUsers.length})
        </h2>
        {flaggedUsers.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-6 text-sm text-slate-400">
            No flagged students. You can flag a false claimant from any record above.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {flaggedUsers.map((f) => (
              <div key={f.id} className="rounded-2xl border border-red-200 bg-red-50/50 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <Shield size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{f.user?.name}</p>
                    <p className="text-xs text-slate-500">
                      {f.user?.studentId} Â· {f.user?.course}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-red-700">Reason: {f.reason}</p>
                    {f.notes && <p className="mt-1 text-xs text-slate-500">Notes: {f.notes}</p>}
                    <p className="mt-2 text-[11px] text-slate-400">
                      Flagged {formatDateTime(f.createdAt)} by{' '}
                      {users.find((u) => u.id === f.createdBy)?.name || 'Admin'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeFlag(f.id)
                      push('Flag cleared.', 'success')
                    }}
                    className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm hover:bg-slate-100"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {flagging && (
        <FlagModal
          student={flagging}
          onClose={() => setFlagging(null)}
          onSave={(payload) => {
            addFlag(payload)
            push(`${flagging.name} flagged as a false claimant.`, 'success')
            setFlagging(null)
          }}
        />
      )}

      {viewing && <TimelineModal record={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

function TimelineModal({ record, onClose }) {
  const { users } = useData()
  const { item, claimant } = record
  const reporter = item ? users.find((u) => u.id === item.reportedBy) : null

  const events = useMemo(() => {
    const evs = []
    if (item) {
      evs.push({
        time: item.createdAt,
        icon: FilePlus,
        tint: 'bg-blue-100 text-blue-600',
        title: `${item.type === 'found' ? 'Found' : 'Lost'} item reported`,
        text: `${reporter?.name || 'Unknown student'} broadcast â€œ${item.name}â€ (${item.location}).`,
      })
    }
    evs.push({
      time: record.claimedAt,
      icon: Hand,
      tint: 'bg-violet-100 text-violet-600',
      title: 'Claimed by the owner',
      text: `${claimant.name} claimed â€œ${item?.name || 'the item'}â€ as their own.`,
    })
    const processor = users.find((u) => u.id === record.processedBy)
    if (record.status === 'rejected') {
      evs.push({
        time: record.processedAt,
        icon: XCircle,
        tint: 'bg-red-100 text-red-600',
        title: 'Claim rejected',
        text: `${processor?.name || 'Admin'} reviewed the proof and rejected the claim.`,
      })
    } else {
      evs.push({
        time: record.processedAt,
        icon: CheckCheck,
        tint: 'bg-emerald-100 text-emerald-600',
        title: 'Claim approved',
        text: `${processor?.name || 'Admin'} approved the claim â€” the claimant was notified to pick it up.`,
      })
      evs.push({
        time: record.releasedAt,
        icon: PackageCheck,
        tint: 'bg-blue-100 text-blue-600',
        title: 'Item released',
        text: `The item was handed over to ${claimant.name} in person and marked as returned.`,
      })
    }
    return evs
      .filter((e) => e.time)
      .sort((a, b) => new Date(a.time) - new Date(b.time))
  }, [item, reporter, claimant, record, users])

  return (
    <Modal open onClose={onClose} title="Claim history">
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <ItemThumb photo={item?.photo} name={item?.name} size="h-12 w-12" text="text-base" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-slate-900">{item?.name || 'Deleted item'}</p>
              <StatusBadge status={record.status} />
            </div>
            <p className="text-xs text-slate-500">
              {claimant.name} ({claimant.studentId}) Â· {item?.category || 'â€”'} Â· {item?.location || 'â€”'}
            </p>
          </div>
        </div>

        <div>
          {events.map((e, i) => (
            <div key={i} className="relative pb-5 pl-10 last:pb-0">
              <span
                className={`absolute top-1 left-0 flex h-6 w-6 items-center justify-center rounded-full ${e.tint}`}
              >
                <e.icon size={13} />
              </span>
              {i < events.length - 1 && (
                <span className="absolute top-8 left-[11px] h-full w-px bg-slate-200" />
              )}
              <p className="text-sm font-semibold text-slate-800">{e.title}</p>
              <p className="text-xs text-slate-500">{e.text}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{formatDateTime(e.time)}</p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

function FlagModal({ student, onClose, onSave }) {
  const [reason, setReason] = useState('False claimant')
  const [notes, setNotes] = useState('')
  const reasons = [
    'False claimant',
    'Claimed item that was not theirs',
    'Multiple rejected claims',
    'Suspicious behavior',
    'Vague or conflicting proof',
  ]
  return (
    <Modal open onClose={onClose} title="Flag false claimant">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!reason.trim()) return
          onSave({ userId: student?.id, reason: reason.trim(), notes: notes.trim() })
        }}
        className="space-y-4 text-sm"
      >
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="font-semibold text-slate-900">{student?.name}</p>
          <p className="text-xs text-slate-500">
            {student?.studentId} Â· {student?.course} Â· {student?.email}
          </p>
        </div>
        <Field label="Reason">
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
          >
            {reasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Notes">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Details, evidence, contextâ€¦" />
        </Field>
        <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          <ShieldAlert size={14} className="shrink-0" />
          Flagged students are warned and their future claims get extra scrutiny.
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 font-semibold text-slate-500 hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700">
            <Flag size={14} /> Flag student
          </button>
        </div>
      </form>
    </Modal>
  )
}
