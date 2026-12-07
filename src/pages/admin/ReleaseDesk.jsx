import { useMemo, useState } from 'react'
import { CheckCircle2, Handshake, Search, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, timeAgo } from '../../utils/helpers'
import Modal from '../../components/common/Modal'
import {
  AdminThumb,
  Button,
  Card,
  PageHeader,
  StatusPill,
} from '../../components/admin/AdminUI'

export default function ReleaseDesk() {
  const { items, claims, users, isFlagged } = useData()
  const { push } = useToast()
  const [code, setCode] = useState('')
  const [selected, setSelected] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const ready = useMemo(
    () =>
      claims
        .filter((c) => c.status === 'approved')
        .map((c) => ({
          claim: c,
          item: items.find((i) => i.id === c.itemId),
          claimant: users.find((u) => u.id === c.claimantId),
        }))
        .filter((r) => r.item && r.claimant)
        .sort((a, b) => new Date(b.claim.processedAt) - new Date(a.claim.processedAt)),
    [claims, items, users],
  )

  function findRelease() {
    const q = code.trim().toLowerCase()
    if (!q) return
    const hit = ready.find(
      (r) =>
        r.claim.id.toLowerCase().includes(q) ||
        String(r.item.id).includes(q) ||
        r.item.name.toLowerCase().includes(q) ||
        (r.item.ref || '').toLowerCase().includes(q),
    )
    if (hit) setSelected(hit)
    else push('No matching approved release found.', 'error')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Release Desk"
        subtitle="Verify the approved claimant, document condition, and close the custody trail."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Desk open · 8:00 AM–6:00 PM
        </span>
      </PageHeader>

      <Card className="border-primary-100 bg-gradient-to-br from-primary-50/70 via-white to-white">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 lg:w-64">
            <p className="text-[11.5px] font-bold text-ink">Find a release</p>
            <p className="text-[10px] text-muted">Search by claim ID, item ID or name</p>
          </div>
          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            <label className="flex h-[42px] flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5">
              <Search size={15} className="shrink-0 text-slate-400" />
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && findRelease()}
                placeholder="e.g. claim-390"
                className="w-full min-w-0 bg-transparent text-[12px] text-ink outline-none placeholder:text-slate-400"
              />
            </label>
            <Button onClick={findRelease} icon={Search}>
              Find release
            </Button>
          </div>
        </div>
      </Card>

      {ready.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Handshake className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">Nothing to release yet</p>
          <p className="text-[11px] text-muted">When a claim is approved it appears here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[320px_1fr]">
          <Card padded={false}>
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-[12.5px] font-bold text-ink">Ready for pickup</p>
                <p className="text-[10px] text-muted">{ready.length} approved claim(s)</p>
              </div>
              <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[9.5px] font-bold text-primary-600">
                PICKUP
              </span>
            </div>
            <ul className="divide-y divide-line">
              {ready.map((r) => (
                <li key={r.claim.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(r)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-primary-50/40 ${
                      selected?.claim.id === r.claim.id ? 'bg-primary-50/60' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold text-ink">{r.item.name}</p>
                      <p className="truncate text-[10px] text-muted">{r.claimant.name}</p>
                      <p className="text-[9.5px] text-muted">Approved {timeAgo(r.claim.processedAt)}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-muted">
                      {r.claim.id}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <div>
            {selected ? (
              <Card>
                {isFlagged(selected.claimant.id) && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl bg-danger-50 px-3 py-2 text-[11px] font-medium text-danger-600">
                    <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                    This claimant is flagged as a false claimant. Verify identity carefully.
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-primary-600">
                    Release {selected.claim.id}
                  </p>
                  <StatusPill status={selected.item.status} />
                </div>
                <h2 className="mt-1 text-[17px] font-bold tracking-[-0.01em] text-ink">{selected.item.name}</h2>

                <div className="mt-3 flex flex-col gap-4 sm:flex-row">
                  <AdminThumb item={selected.item} className="h-24 w-28 rounded-xl" />
                  <div className="space-y-1 text-[11px] text-muted">
                    <p>{selected.item.category} · {selected.item.location}</p>
                    <p>Reported by {users.find((u) => u.id === selected.item.reportedBy)?.name || 'Unknown'}</p>
                    <p>Held since {formatDateTime(selected.item.createdAt)}</p>
                    <p className="font-medium text-primary-600">{selected.item.ref}</p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-emerald-50 p-3.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-wide text-emerald-600">Approved claimant</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-ink">{selected.claimant.name}</p>
                  <p className="text-[10.5px] text-muted">
                    {selected.claimant.studentId} · {selected.claimant.course}
                  </p>
                  <p className="text-[10.5px] text-muted">
                    {selected.claimant.contact} · {selected.claimant.email}
                  </p>
                  <p className="mt-1.5 text-[10.5px] text-muted">
                    <b className="text-ink">Proof:</b> {selected.claim.proof}
                  </p>
                </div>

                <Button
                  className="mt-4 w-full"
                  icon={ShieldCheck}
                  onClick={() => setConfirming(true)}
                >
                  Confirm handover
                </Button>
              </Card>
            ) : (
              <div className="flex h-full min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-line bg-white p-6 text-center text-[12px] text-muted">
                Select a ready release on the left to verify and complete the handover.
              </div>
            )}
          </div>
        </div>
      )}

      {confirming && selected && (
        <ReleaseConfirm
          releasing={selected}
          onClose={() => setConfirming(false)}
          onDone={() => {
            setConfirming(false)
            setSelected(null)
          }}
        />
      )}
    </div>
  )
}

function ReleaseConfirm({ releasing, onClose, onDone }) {
  const { user } = useAuth()
  const { releaseClaim } = useData()
  const { push } = useToast()
  const [receivedBy, setReceivedBy] = useState('')
  const [checks, setChecks] = useState({ idVerified: false, claimVerified: false, itemMatches: false })
  const allChecked = checks.idVerified && checks.claimVerified && checks.itemMatches

  return (
    <Modal open onClose={onClose} title="Record release">
      <div className="space-y-4 text-[12px] text-muted">
        <p>
          Confirm that <b className="text-ink">{releasing.claimant.name}</b> picked up{' '}
          <b className="text-ink">{releasing.item.name}</b> in person.
        </p>

        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
          {[
            ['idVerified', 'Student ID verified'],
            ['claimVerified', `Claim approved & reference matches (${releasing.claim.id})`],
            ['itemMatches', `Item matches the report (${releasing.item.ref || releasing.item.name})`],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={checks[key]}
                onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                className="h-3.5 w-3.5 rounded border-line accent-primary-600"
              />
              {label}
            </label>
          ))}
        </div>

        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink">Received by (name / student ID)</span>
          <input
            value={receivedBy}
            onChange={(e) => setReceivedBy(e.target.value)}
            placeholder={releasing.claimant.studentId}
            className="w-full rounded-xl border border-line px-3.5 py-2.5 text-[12px] text-ink outline-none focus:border-primary-400"
          />
        </label>

        <p className="text-[10.5px] text-muted">Released by: {user?.name}</p>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            icon={CheckCircle2}
            disabled={!allChecked}
            onClick={() => {
              releaseClaim(releasing.claim.id, user?.id, {
                receivedBy: receivedBy.trim() || releasing.claimant.name,
                checks,
              })
              push(`${releasing.claimant.name} recorded as claimant. Item returned.`, 'success')
              onDone()
            }}
          >
            Confirm handover
          </Button>
        </div>
      </div>
    </Modal>
  )
}
