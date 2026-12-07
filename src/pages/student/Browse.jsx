import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  Cpu,
  Glasses,
  LayoutGrid,
  MoreHorizontal,
  Search,
  Shirt,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import PageHero from '../../components/student/PageHero'
import HeroSearch from '../../components/student/HeroSearch'
import StudentItemCard from '../../components/student/ItemCard'
import DetailModal from '../../components/student/DetailModal'
import { Chip, SelectPill } from '../../components/student/Filters'

const CHIPS = [
  { key: 'all', label: 'All', icon: LayoutGrid },
  { key: 'Electronics', label: 'Electronics', icon: Cpu },
  { key: 'Accessories', label: 'Accessories', icon: Glasses },
  { key: 'Books', label: 'Books', icon: BookOpen },
  { key: 'Clothing', label: 'Clothing', icon: Shirt },
  { key: 'Others', label: 'Others', icon: MoreHorizontal },
]

const FEATURED = ['Electronics', 'Accessories', 'Books', 'Clothing']

export default function Browse() {
  const { items } = useData()
  const { push } = useToast()
  const [params, setParams] = useSearchParams()
  const [saved, setSaved] = useLocalStorage('Back2You_saved', [])
  const [keyword, setKeyword] = useState(params.get('q') || '')
  const [type, setType] = useState(params.get('type') || 'all')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState(null)

  // Keep the field in sync when arriving from a hero search.
  useEffect(() => {
    setKeyword(params.get('q') || '')
    setType(params.get('type') || 'all')
  }, [params])

  const visible = useMemo(
    () =>
      items
        .filter((i) => !['rejected', 'archived', 'unclaimed', 'returned', 'pending'].includes(i.status))
        .filter((i) => (i.type === 'found' ? i.itemReceived !== false : true))
        .filter((i) => (type === 'all' ? true : i.type === type))
        .filter((i) => {
          if (category === 'all') return true
          if (category === 'Others') return !FEATURED.includes(i.category)
          return i.category === category
        })
        .filter((i) => {
          if (!keyword.trim()) return true
          const k = keyword.toLowerCase()
          return [i.name, i.description, i.location, i.category].join(' ').toLowerCase().includes(k)
        })
        .sort((a, b) =>
          sort === 'oldest'
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt),
        ),
    [items, keyword, type, category, sort],
  )

  const activeFilters = (keyword ? 1 : 0) + (type !== 'all' ? 1 : 0) + (category !== 'all' ? 1 : 0)

  function clearAll() {
    setKeyword('')
    setType('all')
    setCategory('all')
    setParams({})
  }

  function toggleSave(item) {
    const has = saved.includes(item.id)
    setSaved((prev) => (has ? prev.filter((id) => id !== item.id) : [...prev, item.id]))
    push(has ? 'Removed from your saved items.' : 'Saved to your items.', 'success')
  }

  return (
    <div className="space-y-5">
      <PageHero
        size="sm"
        title="Browse Items"
        subtitle="Explore lost and found items across campus."
      >
        <HeroSearch value={keyword} onChange={setKeyword} placeholder="Search for items..." />
      </PageHero>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-0.5">
          {CHIPS.map(({ key, label, icon }) => (
            <Chip key={key} active={category === key} onClick={() => setCategory(key)} icon={icon}>
              {label}
            </Chip>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {activeFilters > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium text-primary-600 transition hover:bg-primary-50"
            >
              <X size={12} /> Clear ({activeFilters})
            </button>
          )}
          <SelectPill
            label="Sort items"
            icon={SlidersHorizontal}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted">
        <p>
          <span className="font-semibold text-ink">{visible.length}</span> active report
          {visible.length === 1 ? '' : 's'}
          {type !== 'all' && <span> · {type === 'lost' ? 'Lost' : 'Found'} only</span>}
        </p>
        {type !== 'all' && (
          <button type="button" onClick={() => setType('all')} className="font-medium text-primary-600 hover:underline">
            Show lost &amp; found
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <Search className="h-9 w-9 text-slate-300" />
          <p className="text-[13px] font-semibold text-ink">No matching items</p>
          <p className="text-[11px] text-muted">Try changing your filters or search keyword.</p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-2 rounded-full bg-primary-600 px-4 py-2 text-[11.5px] font-semibold text-white hover:bg-primary-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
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

      {selected && <DetailModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
