import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Flag,
  Headphones,
  HelpCircle,
  Mail,
  Send,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../utils/helpers'
import Modal from '../../components/common/Modal'
import PageHero from '../../components/student/PageHero'

const FAQS = [
  {
    q: 'How do I claim an item I lost?',
    a: 'Open Browse Items, find the matching report and choose “This is mine — claim it”. Describe a detail only the owner would know — the staff use it to verify ownership.',
  },
  {
    q: 'Where do I pick up an approved item?',
    a: 'Bring your campus ID to the Lost & Found office in Student Union 112, Monday to Friday, 8:00 AM – 5:00 PM.',
  },
  {
    q: 'How long are found items held?',
    a: 'Items are held for 30 days. Unclaimed items are handled according to university policy after that period.',
  },
  {
    q: 'Who can see my report?',
    a: 'Only the details you publish are visible. Private identifying details are kept for staff verification and never shown publicly.',
  },
]

const PROBLEM_CATEGORIES = [
  'Portal bug',
  'Item or claim',
  'Account access',
  'Pickup / release',
  'Notifications',
  'Other',
]

const PROBLEM_STATUS = {
  open: { label: 'Open', tone: 'bg-amber-50 text-amber-700 ring-amber-200' },
  'in-progress': { label: 'In progress', tone: 'bg-sky-50 text-sky-700 ring-sky-200' },
  resolved: { label: 'Resolved', tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
}

const CARDS = [
  {
    key: 'faq',
    icon: HelpCircle,
    title: 'FAQs',
    body: 'Find answers to common questions.',
    tone: 'bg-primary-50 text-primary-600',
  },
  {
    key: 'contact',
    icon: Mail,
    title: 'Contact Support',
    body: 'Get in touch with our team.',
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    key: 'instructions',
    icon: BookOpen,
    title: 'Instructions',
    body: 'Learn how to use the portal.',
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    key: 'problem',
    icon: Flag,
    title: 'Report a Problem',
    body: 'Let us know if you encounter any issues.',
    tone: 'bg-amber-50 text-amber-600',
  },
]

export default function Help() {
  const { user } = useAuth()
  const { problemReports, addProblemReport } = useData()
  const { push } = useToast()
  const location = useLocation()
  const [openFaq, setOpenFaq] = useState(null)
  const [modal, setModal] = useState(null)
  const [problem, setProblem] = useState('')
  const [category, setCategory] = useState(PROBLEM_CATEGORIES[0])

  const myReports = useMemo(
    () =>
      problemReports
        .filter((r) => r.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [problemReports, user],
  )

  function submitProblem(e) {
    e.preventDefault()
    const result = addProblemReport({
      category,
      message: problem,
      page: location.pathname,
    })
    if (!result.ok) return push(result.error, 'error')
    push('Problem reported. The admin team can now see it.', 'success')
    setProblem('')
    setCategory(PROBLEM_CATEGORIES[0])
    setModal(null)
  }

  return (
    <div className="space-y-5">
      <PageHero size="sm" title="Help & Support" subtitle="We're here to help you." photo={null} art={<HeadphonesArt />} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CARDS.map(({ key, icon: Icon, title, body, tone }) => {
          const content = (
            <>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-semibold text-ink">{title}</span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-muted">{body}</span>
              </span>
              <ArrowRight size={15} className="mt-1 shrink-0 text-slate-300" />
            </>
          )

          if (key === 'contact') {
            return (
              <a
                key={key}
                href="mailto:lostandfound@northbridge.edu?subject=Back2You%20support%20request"
                className="flex items-start gap-3 rounded-[16px] border border-line bg-white px-4 py-4 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-sm"
              >
                {content}
              </a>
            )
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === 'faq') {
                  setOpenFaq(openFaq === 0 ? null : 0)
                  setModal(null)
                } else {
                  setModal(key)
                }
              }}
              aria-expanded={key === 'faq' ? openFaq === 0 : undefined}
              className="flex items-start gap-3 rounded-[16px] border border-line bg-white px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-sm"
            >
              {content}
            </button>
          )
        })}
      </div>

      {myReports.length > 0 && (
        <div className="overflow-hidden rounded-[18px] border border-line bg-white soft-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div>
              <p className="text-[12px] font-bold text-ink">Your problem reports</p>
              <p className="text-[10px] text-muted">Reviewed by the admin support desk.</p>
            </div>
            <span className="rounded-full bg-primary-50 px-2.5 py-1 text-[10px] font-semibold text-primary-600">
              {myReports.length}
            </span>
          </div>
          <ul className="divide-y divide-line">
            {myReports.slice(0, 5).map((report) => {
              const meta = PROBLEM_STATUS[report.status] || PROBLEM_STATUS.open
              return (
                <li key={report.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset ${meta.tone}`}
                    >
                      <span className="h-1 w-1 rounded-full bg-current" />
                      {meta.label}
                    </span>
                    <span className="text-[10.5px] font-semibold text-ink">{report.category}</span>
                    <span className="text-[10px] text-muted">{formatDateTime(report.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                    {report.message}
                  </p>
                  {report.note && (
                    <p className="mt-1.5 rounded-lg bg-primary-50/70 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-primary-700">
                      Admin reply: {report.note}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {openFaq !== null && (
        <div className="overflow-hidden rounded-[18px] border border-line bg-white soft-card">
          <p className="border-b border-line px-4 py-3 text-[12px] font-bold text-ink">Frequently asked questions</p>
          <ul className="divide-y divide-line">
            {FAQS.map((f, i) => {
              const open = openFaq === i
              return (
                <li key={f.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <span className="text-[12px] font-medium text-ink">{f.q}</span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && <p className="px-4 pb-3.5 text-[11px] leading-relaxed text-muted">{f.a}</p>}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-3 rounded-[18px] border border-line bg-white px-4 py-3.5 soft-card sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
            <Headphones size={16} />
          </span>
          <div>
            <p className="text-[12px] font-semibold text-ink">Need immediate help?</p>
            <p className="text-[10.5px] text-muted">Our support team is available 24/7.</p>
          </div>
        </div>
        <a
          href="mailto:lostandfound@northbridge.edu?subject=Urgent%20Back2You%20help"
          className="w-full rounded-full bg-primary-600 px-5 py-2 text-center text-[11.5px] font-semibold text-white transition hover:bg-primary-700 sm:w-auto"
        >
          Contact Us
        </a>
      </div>

      {modal === 'instructions' && (
        <Modal open onClose={() => setModal(null)} title="How Back2You works">
          <ol className="space-y-3 text-[12px] text-muted">
            {[
              ['Report the item', 'Lost something? File a report with a clear description and the last place you had it.'],
              ['Hand in found items', 'Found something? Report it, then bring the item to Student Union 112.'],
              ['Claim with proof', 'Browse found items and submit a detail only the owner would know.'],
              ['Collect at the desk', 'Once approved, bring your campus ID to the Lost & Found office.'],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-50 text-[10.5px] font-bold text-primary-600">
                  {i + 1}
                </span>
                <span>
                  <b className="block text-ink">{title}</b>
                  {body}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex justify-end">
            <Link
              to="/app/student/report"
              className="rounded-xl bg-primary-600 px-4 py-2 text-[11.5px] font-semibold text-white hover:bg-primary-700"
            >
              Start a report
            </Link>
          </div>
        </Modal>
      )}

      {modal === 'problem' && (
        <Modal open onClose={() => setModal(null)} title="Report a problem">
          <form className="space-y-3" onSubmit={submitProblem}>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">What is this about?</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-line bg-white px-3 text-[12px] outline-none focus:border-primary-400"
              >
                {PROBLEM_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11.5px] font-semibold text-ink">What went wrong?</span>
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                rows={4}
                required
                placeholder="Describe the issue and what you expected to happen."
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-[12px] outline-none focus:border-primary-400"
              />
            </label>
            <p className="text-[10px] leading-relaxed text-muted">
              We attach the page you are on so the admin team can reproduce the issue. You can
              track their reply below “Your problem reports”.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-xl px-4 py-2 text-[11.5px] font-semibold text-muted hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-[11.5px] font-semibold text-white hover:bg-primary-700"
              >
                <Send size={13} /> Send report
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function HeadphonesArt() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
      <path
        d="M14 38v-4a18 18 0 0136 0v4"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.95"
      />
      <rect x="10" y="34" width="10" height="16" rx="5" fill="white" fillOpacity="0.95" />
      <rect x="44" y="34" width="10" height="16" rx="5" fill="white" fillOpacity="0.95" />
      <path d="M44 50c0 4-4 6-9 6" stroke="white" strokeWidth="3.4" strokeLinecap="round" strokeOpacity="0.85" />
      <circle cx="52" cy="20" r="2.4" fill="#FDE68A" />
      <circle cx="12" cy="24" r="1.8" fill="#BFD3FE" />
    </svg>
  )
}
