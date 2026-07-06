import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { JournalEntry, Project } from '../lib/types'
import { PageHeader } from '../components/PageHeader'
import { FilterBar } from '../components/FilterBar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { Field, ProjectSelect } from '../components/FormFields'
import { formatDate, inputCls, primaryBtnCls, secondaryBtnCls, textareaCls } from '../lib/ui'

interface FormState {
  entry_date: string
  title: string
  shipped: string
  learned: string
  project_id: string | null
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

const emptyForm = (): FormState => ({
  entry_date: today(),
  title: '',
  shipped: '',
  learned: '',
  project_id: null,
})

export function Journal() {
  const { rows, loading, refresh } = useRows<JournalEntry>('journal_entries', 'entry_date', false)
  const { rows: projects } = useRows<Project>('projects', 'name', true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<JournalEntry | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm())
  const [saving, setSaving] = useState(false)

  const projectName = (id: string | null) => projects.find((p) => p.id === id)?.name

  const filtered = useMemo(() => {
    if (!search) return rows
    const q = search.toLowerCase()
    return rows.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.shipped.toLowerCase().includes(q) ||
        e.learned.toLowerCase().includes(q),
    )
  }, [rows, search])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setModalOpen(true)
  }

  const openEdit = (e: JournalEntry) => {
    setEditing(e)
    setForm({
      entry_date: e.entry_date,
      title: e.title,
      shipped: e.shipped,
      learned: e.learned,
      project_id: e.project_id,
    })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    if (editing) {
      await supabase.from('journal_entries').update(form).eq('id', editing.id)
    } else {
      await supabase.from('journal_entries').insert(form)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (e: JournalEntry) => {
    if (!confirm(`Delete journal entry "${e.title}"?`)) return
    await supabase.from('journal_entries').delete().eq('id', e.id)
    refresh()
  }

  return (
    <div>
      <PageHeader
        emoji="📈"
        title="Build Journal"
        description="A running log of what you shipped and what you learned."
        actionLabel="New entry"
        onAction={openCreate}
      >
        <FilterBar search={search} onSearch={setSearch} searchPlaceholder="Search entries…" />
      </PageHeader>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji="📈"
          title={rows.length === 0 ? 'No entries yet' : 'No matches'}
          hint={
            rows.length === 0
              ? 'Ship something small today and write it down. Future you will thank you.'
              : 'Try a different search.'
          }
        />
      ) : (
        <ol className="relative ml-3 space-y-6 border-l-2 border-stone-200 pl-6">
          {filtered.map((entry) => (
            <li key={entry.id} className="group relative">
              <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-500 ring-1 ring-stone-200" />
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-stone-400">
                      {formatDate(entry.entry_date)}
                      {projectName(entry.project_id) && (
                        <span className="ml-2 normal-case tracking-normal">📁 {projectName(entry.project_id)}</span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-stone-900">{entry.title}</h3>
                  </div>
                  <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button onClick={() => openEdit(entry)} className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(entry)} className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                {entry.shipped && (
                  <div className="mt-3">
                    <div className="text-xs font-semibold text-emerald-600">🚢 Shipped</div>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-stone-700">{entry.shipped}</p>
                  </div>
                )}
                {entry.learned && (
                  <div className="mt-3">
                    <div className="text-xs font-semibold text-indigo-600">🧠 Learned</div>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-stone-700">{entry.learned}</p>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit entry' : 'New journal entry'} onClose={() => setModalOpen(false)} wide>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <input
                type="date"
                value={form.entry_date}
                onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Project (optional)">
              <ProjectSelect value={form.project_id} onChange={(v) => setForm({ ...form, project_id: v })} projects={projects} />
            </Field>
          </div>
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="e.g. Shipped the login flow"
              autoFocus
            />
          </Field>
          <Field label="What you shipped">
            <textarea
              value={form.shipped}
              onChange={(e) => setForm({ ...form, shipped: e.target.value })}
              rows={3}
              className={textareaCls}
              placeholder="Features, fixes, demos, submissions…"
            />
          </Field>
          <Field label="What you learned">
            <textarea
              value={form.learned}
              onChange={(e) => setForm({ ...form, learned: e.target.value })}
              rows={3}
              className={textareaCls}
              placeholder="Technical lessons, product insights, mistakes to avoid…"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button onClick={save} disabled={saving || !form.title.trim()} className={primaryBtnCls}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add entry'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
