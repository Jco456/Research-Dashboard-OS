import { Search } from 'lucide-react'
import { statusLabel } from '../lib/meta'

interface FilterBarProps {
  search: string
  onSearch: (v: string) => void
  statusOptions?: string[]
  status?: string
  onStatus?: (v: string) => void
  searchPlaceholder?: string
}

/** Search box plus optional status filter chips, used at the top of each list page. */
export function FilterBar({
  search,
  onSearch,
  statusOptions,
  status,
  onStatus,
  searchPlaceholder = 'Search…',
}: FilterBarProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-56 flex-1 sm:max-w-xs">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-stone-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
        />
      </div>
      {statusOptions && onStatus && (
        <div className="flex flex-wrap gap-1.5">
          <FilterChip label="All" active={status === ''} onClick={() => onStatus('')} />
          {statusOptions.map((opt) => (
            <FilterChip key={opt} label={statusLabel(opt)} active={status === opt} onClick={() => onStatus(opt)} />
          ))}
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
        active
          ? 'bg-stone-900 text-white'
          : 'border border-stone-300 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900'
      }`}
    >
      {label}
    </button>
  )
}
