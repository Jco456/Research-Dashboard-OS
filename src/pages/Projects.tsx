import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { Project, ProjectStatus, ProjectType } from '../lib/types'
import { projectStatusColors, projectTypeColors } from '../lib/meta'
import { PageHeader } from '../components/PageHeader'
import { FilterBar } from '../components/FilterBar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import { Field, OptionSelect } from '../components/FormFields'
import { formatDate, inputCls, primaryBtnCls, secondaryBtnCls, textareaCls } from '../lib/ui'

const TYPES: ProjectType[] = ['competition', 'personal', 'research', 'other']
const STATUSES: ProjectStatus[] = ['active', 'paused', 'completed', 'archived']

interface FormState {
  name: string
  type: ProjectType
  status: ProjectStatus
  description: string
}

const emptyForm: FormState = { name: '', type: 'personal', status: 'active', description: '' }

export function Projects() {
  const { rows, loading, refresh } = useRows<Project>('projects')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(
    () =>
      rows.filter(
        (p) =>
          (!status || p.status === status) &&
          (!search || p.name.toLowerCase().includes(search.toLowerCase())),
      ),
    [rows, search, status],
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (p: Project) => {
    setEditing(p)
    setForm({ name: p.name, type: p.type, status: p.status, description: p.description })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    if (editing) {
      await supabase.from('projects').update(form).eq('id', editing.id)
    } else {
      await supabase.from('projects').insert(form)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (p: Project) => {
    if (!confirm(`Delete project "${p.name}"? Entries linked to it will be kept but unlinked.`)) return
    await supabase.from('projects').delete().eq('id', p.id)
    refresh()
  }

  return (
    <div>
      <PageHeader
        emoji="📁"
        title="Projects"
        description="Competitions, personal builds, research — everything else can link to these."
        actionLabel="New project"
        onAction={openCreate}
      >
        <FilterBar
          search={search}
          onSearch={setSearch}
          statusOptions={STATUSES}
          status={status}
          onStatus={setStatus}
          searchPlaceholder="Search projects…"
        />
      </PageHeader>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji="📁"
          title={rows.length === 0 ? 'No projects yet' : 'No matches'}
          hint={
            rows.length === 0
              ? 'Create your first project — e.g. "Business Case Competition 2026".'
              : 'Try a different search or filter.'
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((p) => (
            <div key={p.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-stone-300 transition">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">{p.name}</h3>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition"
                    aria-label="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => remove(p)}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition"
                    aria-label="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusBadge value={p.type} colorMap={projectTypeColors} />
                <StatusBadge value={p.status} colorMap={projectStatusColors} />
              </div>
              {p.description && <p className="mt-3 line-clamp-3 text-sm text-stone-600">{p.description}</p>}
              <p className="mt-3 text-xs text-stone-400">Created {formatDate(p.created_at)}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit project' : 'New project'} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <Field label="Name">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
              placeholder="e.g. Business Plan Competition 2026"
              autoFocus
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <OptionSelect value={form.type} onChange={(v) => setForm({ ...form, type: v as ProjectType })} options={TYPES} />
            </Field>
            <Field label="Status">
              <OptionSelect value={form.status} onChange={(v) => setForm({ ...form, status: v as ProjectStatus })} options={STATUSES} />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className={textareaCls}
              placeholder="What is this project about?"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button onClick={save} disabled={saving || !form.name.trim()} className={primaryBtnCls}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
