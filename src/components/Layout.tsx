import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, LogOut, Menu, Search, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { MODULES } from '../lib/meta'
import { GlobalSearch } from './GlobalSearch'

export function Layout() {
  const { session } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`

  const nav = (
    <>
      <div className="mb-6 flex items-center gap-2 px-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white">
          R
        </div>
        <div className="text-sm font-extrabold tracking-tight text-stone-900">Research Dashboard</div>
      </div>

      <button
        onClick={() => {
          setSearchOpen(true)
          setMobileOpen(false)
        }}
        className="mb-4 flex w-full items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-400 hover:border-stone-400 hover:text-stone-600 transition"
      >
        <Search size={15} />
        Search everything…
      </button>

      <nav className="flex flex-1 flex-col gap-0.5" onClick={() => setMobileOpen(false)}>
        <NavLink to="/" end className={navLinkCls}>
          <LayoutDashboard size={16} />
          Dashboard
        </NavLink>
        <NavLink to="/projects" className={navLinkCls}>
          <FolderKanban size={16} />
          Projects
        </NavLink>

        <div className="mt-4 mb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-stone-400">
          Modules
        </div>
        {MODULES.map((m) => (
          <NavLink key={m.key} to={m.path} className={navLinkCls}>
            <span className="w-4 text-center text-sm leading-none">{m.emoji}</span>
            {m.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 border-t border-stone-200 pt-4">
        <div className="truncate px-3 text-xs text-stone-500">{session?.user.email}</div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-2 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-stone-200 bg-white px-3 py-5 lg:flex">
        {nav}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">
            R
          </div>
          <span className="text-sm font-extrabold tracking-tight">Research Dashboard</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSearchOpen(true)}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Search"
          >
            <Search size={18} />
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-stone-900/40" />
          <aside
            className="absolute inset-y-0 left-0 flex w-72 flex-col overflow-y-auto bg-white px-3 py-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {nav}
          </aside>
        </div>
      )}

      <main className="px-4 py-6 sm:px-8 lg:ml-64 lg:py-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
