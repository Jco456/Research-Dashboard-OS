import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { MODULES, ideaStatusColors, problemSeverityColors } from '../lib/meta'
import { StatusBadge } from '../components/StatusBadge'
import { relativeTime } from '../lib/ui'
import type { Idea, Problem } from '../lib/types'

interface ActivityItem {
  id: string
  title: string
  emoji: string
  moduleLabel: string
  path: string
  updated_at: string
}

export function Dashboard() {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [activity, setActivity] = useState<ActivityItem[]>([])
  const [openProblems, setOpenProblems] = useState<Problem[]>([])
  const [activeIdeas, setActiveIdeas] = useState<Idea[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const countResults = await Promise.all(
        MODULES.map(async (m) => {
          const { count } = await supabase.from(m.table).select('*', { count: 'exact', head: true })
          return [m.key, count ?? 0] as const
        }),
      )
      setCounts(Object.fromEntries(countResults))

      const recentResults = await Promise.all(
        MODULES.map(async (m) => {
          const titleCol = 'title'
          const { data } = await supabase
            .from(m.table)
            .select(`id, ${titleCol}, updated_at`)
            .order('updated_at', { ascending: false })
            .limit(3)
          return ((data as Record<string, string>[] | null) ?? []).map((row) => ({
            id: row.id,
            title: row[titleCol],
            emoji: m.emoji,
            moduleLabel: m.label,
            path: m.path,
            updated_at: row.updated_at,
          }))
        }),
      )
      setActivity(
        recentResults
          .flat()
          .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
          .slice(0, 8),
      )

      const [{ data: problems }, { data: ideas }] = await Promise.all([
        supabase
          .from('problems')
          .select('*')
          .in('status', ['new', 'exploring'])
          .order('updated_at', { ascending: false })
          .limit(5),
        supabase
          .from('ideas')
          .select('*')
          .in('status', ['spark', 'exploring', 'validated'])
          .order('updated_at', { ascending: false })
          .limit(5),
      ])
      setOpenProblems((problems as Problem[]) ?? [])
      setActiveIdeas((ideas as Idea[]) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">{greeting} 👋</h1>
        <p className="mt-1 text-sm text-stone-500">
          Your research workspace at a glance —{' '}
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.
        </p>
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {MODULES.map((m) => (
          <Link
            key={m.key}
            to={m.path}
            className="group rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between">
              <span className="text-xl">{m.emoji}</span>
              <span className="text-xl font-extrabold text-stone-900">
                {loading ? '·' : (counts[m.key] ?? 0)}
              </span>
            </div>
            <div className="mt-2 text-sm font-bold text-stone-800 group-hover:text-indigo-600 transition">
              {m.label}
            </div>
            <div className="mt-0.5 line-clamp-1 text-xs text-stone-400">{m.description}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Recent activity */}
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-stone-500">Recent activity</h2>
          {loading ? (
            <p className="py-4 text-sm text-stone-400">Loading…</p>
          ) : activity.length === 0 ? (
            <p className="py-4 text-sm text-stone-400">
              Nothing here yet — start by capturing a problem or an idea.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {activity.map((item) => (
                <li key={`${item.path}-${item.id}`}>
                  <Link to={item.path} className="flex items-center gap-3 py-2.5 hover:bg-stone-50 rounded-lg px-2 -mx-2 transition">
                    <span>{item.emoji}</span>
                    <span className="flex-1 truncate text-sm font-medium text-stone-800">{item.title}</span>
                    <span className="hidden text-xs text-stone-400 sm:block">{item.moduleLabel}</span>
                    <span className="shrink-0 text-xs text-stone-400">{relativeTime(item.updated_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Open problems */}
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">📒 Open problems</h2>
            <Link to="/problems" className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <p className="py-4 text-sm text-stone-400">Loading…</p>
          ) : openProblems.length === 0 ? (
            <p className="py-4 text-sm text-stone-400">No open problems. Nice — or you haven't looked hard enough.</p>
          ) : (
            <ul className="space-y-2">
              {openProblems.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <StatusBadge value={p.severity} colorMap={problemSeverityColors} />
                  <span className="truncate text-sm text-stone-700">{p.title}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Active ideas */}
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">💡 Active ideas</h2>
            <Link to="/ideas" className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <p className="py-4 text-sm text-stone-400">Loading…</p>
          ) : activeIdeas.length === 0 ? (
            <p className="py-4 text-sm text-stone-400">No active ideas yet. Turn a problem into one.</p>
          ) : (
            <ul className="space-y-2">
              {activeIdeas.map((i) => (
                <li key={i.id} className="flex items-center gap-2">
                  <StatusBadge value={i.status} colorMap={ideaStatusColors} />
                  <span className="truncate text-sm text-stone-700">{i.title}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
