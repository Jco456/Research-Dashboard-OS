import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { MODULES } from '../lib/meta'

interface SearchHit {
  id: string
  title: string
  moduleLabel: string
  emoji: string
  path: string
}

// table -> column that holds the display title
const SEARCH_TARGETS: { table: string; column: string; label: string; emoji: string; path: string }[] = [
  { table: 'projects', column: 'name', label: 'Projects', emoji: '📁', path: '/projects' },
  ...MODULES.map((m) => ({
    table: m.table,
    column: 'title',
    label: m.label,
    emoji: m.emoji,
    path: m.path,
  })),
]

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<SearchHit[]>([])
  const [searching, setSearching] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQuery('')
      setHits([])
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setHits([])
      return
    }
    setSearching(true)
    const timer = setTimeout(async () => {
      const results = await Promise.all(
        SEARCH_TARGETS.map(async (t) => {
          const { data } = await supabase
            .from(t.table)
            .select(`id, ${t.column}`)
            .ilike(t.column, `%${q}%`)
            .limit(5)
          return ((data as Record<string, string>[] | null) ?? []).map((row) => ({
            id: row.id,
            title: row[t.column],
            moduleLabel: t.label,
            emoji: t.emoji,
            path: t.path,
          }))
        }),
      )
      setHits(results.flat())
      setSearching(false)
    }, 250)
    return () => clearTimeout(timer)
  }, [query, open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/40 p-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-stone-100 px-4 py-3">
          <Search size={17} className="text-stone-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all modules…"
            className="flex-1 border-none bg-transparent text-sm outline-none placeholder:text-stone-400"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {searching && <p className="px-3 py-4 text-sm text-stone-400">Searching…</p>}
          {!searching && query.trim().length >= 2 && hits.length === 0 && (
            <p className="px-3 py-4 text-sm text-stone-400">No matches for “{query.trim()}”.</p>
          )}
          {!searching && query.trim().length < 2 && (
            <p className="px-3 py-4 text-sm text-stone-400">Type at least 2 characters to search titles everywhere.</p>
          )}
          {hits.map((hit) => (
            <button
              key={`${hit.path}-${hit.id}`}
              onClick={() => {
                onClose()
                navigate(hit.path)
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-stone-100 transition"
            >
              <span className="text-base">{hit.emoji}</span>
              <span className="flex-1 truncate text-sm font-medium text-stone-800">{hit.title}</span>
              <span className="shrink-0 text-xs text-stone-400">{hit.moduleLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
