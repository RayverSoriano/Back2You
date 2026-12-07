import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CirclePlus,
  Glasses,
  LayoutGrid,
  MoreHorizontal,
  PackageSearch,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Cpu,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import PageHero from '../../components/student/PageHero'
import HeroSearch from '../../components/student/HeroSearch'
import StudentItemCard from '../../components/student/ItemCard'
import DetailModal from '../../components/student/DetailModal'
import { Chip, SelectPill } from '../../components/student/Filters'

const QUICK_LINKS = [
  {
    to: '/app/student/browse?type=lost',
    icon: ShoppingBag,
    title: 'Lost Items',
    body: 'Browse what you lost',
    tone: 'border-[#DFE9FF] bg-[#EEF4FF]',
    tile: 'bg-white/80 text-primary-600',
  },
  {
    to: '/app/student/browse?type=found',
    icon: Sparkles,
    title: 'Found Items',
    body: "See what's been found",
    tone: 'border-[#D7F5E3] bg-[#EAFBF1]',
    tile: 'bg-white/80 text-emerald-600',
  },
  {
    to: '/app/student/report',
    icon: CirclePlus,
    title: 'Report an Item',
    body: 'Let others know',
    tone: 'border-[#E7DEFF] bg-[#F3EFFF]',
    tile: 'bg-white/80 text-violet-600',
  },
  {
    to: '/app/student/help',
    icon: ShieldCheck,
    title: 'Safety Tips',
    body: 'Keep your belongings safe',
    tone: 'border-[#FBEBC8] bg-[#FFF8E8]',
    tile: 'bg-white/80 text-amber-500',
  },
]

const CHIPS = [
  { key: 'all', label: 'All Categories', icon: LayoutGrid },
  { key: 'Electronics', label: 'Electronics', icon: Cpu },
  { key: 'Accessories', label: 'Accessories', icon: Glasses },
  { key: 'Books', label: 'Books', icon: BookOpen },
  { key: 'Clothing', label: 'Clothing', icon: Shirt },
  { key: 'Others', label: 'Others', icon: MoreHorizontal },
]

const FEATURED = ['Electronics', 'Accessories', 'Books', 'Clothing']

export default function Home() {
  const { items } = useData()
  const { push } = useToast()
  const navigate = useNavigate()
  const [saved, setSaved] = useLocalStorage('Back2You_saved', [])
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState(null)

  const recent = useMemo(() => {
    return items
      .filter((i) => !['pending', 'rejected', 'archived', 'unclaimed', 'returned'].includes(i.status))
      .filter((i) => (i.type === 'found' ? i.itemReceived !== false : true))
      .filter((i) => {
        if (category === 'all') return true
        if (category === 'Others') return !FEATURED.includes(i.category)
        return i.category === category
      })
      .filter((i) => (status === 'all' ? true : i.status === status))
      .sort((a, b) =>
        sort === 'oldest'
          ? new Date(a.createdAt) - new Date(b.createdAt)
          : new Date(b.createdAt) - new Date(a.createdAt),
      )
      .slice(0, 6)
  }, [items, category, status, sort])

  function toggleSave(item) {
    const has = saved.includes(item.id)
    setSaved((prev) => (has ? prev.filter((id) => id !== item.id) : [...prev, item.id]))
    push(has ? 'Removed from your saved items.' : 'Saved to your items.', 'success')
  }

  return (
    <div className="space-y-5">
      <PageHero
        title="Find what you"
        highlight="lost or help someone else!"
        subtitle="Back2You — Campus Lost & Found Portal"
      >
        <HeroSearch
          onSubmit={(q) => navigate(`/app/student/browse${q ? `?q=${encodeURIComponent(q)}` : ''}`)}
        />
      </PageHero>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_LINKS.map(({ to, icon: Icon, title, body, tone, tile }) => (
          <Link
            key={title}
            to={to}
            className={`group flex items-center gap-3 rounded-[16px] border px-3.5 py-3 transition hover:-translate-y-0.5 hover:shadow-sm ${tone}`}
          >
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-sm ${tile}`}>
              <Icon size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-semibold text-ink">{title}</span>
              <span className="mt-0.5 block truncate text-[10px] text-muted">{body}</span>
            </span>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/80 text-ink/70 transition group-hover:bg-white">
              <ArrowRight size={13} />
            </span>
          </Link>
        ))}
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-[18px] w-[3px] rounded-full bg-primary-600" />
            <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">Recent Reports</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-[11px] text-muted sm:block">Sort by:</span>
            <SelectPill
              label="Sort reports"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
              ]}
            />
            <SelectPill
              label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              icon={PackageSearch}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'available', label: 'Available' },
                { value: 'matched', label: 'Matched' },
                { value: 'claim-submitted', label: 'Claim submitted' },
              ]}
            />
          </div>
        </div>

        <div className="scrollbar-none mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {CHIPS.map(({ key, label, icon }) => (
            <Chip key={key} active={category === key} onClick={() => setCategory(key)} icon={icon}>
              {label}
            </Chip>
          ))}
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
            <Search className="h-8 w-8 text-slate-300" />
            <p className="text-[13px] font-semibold text-ink">No reports match this filter</p>
            <p className="text-[11px] text-muted">Try another category or status.</p>
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {recent.map((item) => (
              <StudentItemCard
                key={item.id}
                item={item}
                onSelect={setSelected}
                saved={saved.includes(item.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        )}
      </section>

      {selected && <DetailModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
