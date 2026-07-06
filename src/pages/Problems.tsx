import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Trash2, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { Problem, ProblemSeverity, ProblemStatus, Project } from '../lib/types'
import { problemSeverityColors, problemStatusColors } from '../lib/meta'
import { PageHeader } from '../components/PageHeader'
import { FilterBar } from '../components/FilterBar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import { TagInput, TagList } from '../components/TagInput'
import { Field, OptionSelect, ProjectSelect } from '../components/FormFields'
import { inputCls, primaryBtnCls, relativeTime, secondaryBtnCls, textareaCls } from '../lib/ui'

const SEVERITIES: ProblemSeverity[] = ['minor', 'annoying', 'painful']
const STATUSES: ProblemStatus[] = ['new', 'exploring', 'parked', 'solved']

interface FormState {
  title: string
  context: string
  severity: ProblemSeverity
  status: ProblemStatus
  tags: string[]
  project_id: string | null
}

const emptyForm: FormState = {
  title: '',
  context: '',
  severity: 'annoying',
  status: 'new',
  tags: [],
  project_id: null,
}

export function Problems() {
  const { rows, loading, refresh } = useRows<Problem>('problems')
  const { rows: projects } = useRows<Project>('projects', 'name', true)
  const [quick, setQuick] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Problem | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)

  const projectName = (id: string | null) => projects.find((p) => p.id === id)?.name

  const filtered = useMemo(
    () =>
      rows.filter((p) => {
        const q = search.toLowerCase()
        return (
          (!status || p.status === status) &&
          (!search ||
            p.title.toLowerCase().includes(q) ||
            p.context.toLowerCase().includes(q) ||
            p.tags.some((t) => t.includes(q)))
        )
      }),
    [rows, search, status],
  )

  const quickCapture = async (e: FormEvent) => {
    e.preventDefault()
    const title = quick.trim()
    if (!title) return
    setQuick('')
    await supabase.from('problems').insert({ title })
    refresh()
  }

  const openEdit = (p: Problem) => {
    setEditing(p)
    setForm({
      title: p.title,
      context: p.context,
      severity: p.severity,
      status: p.status,
      tags: p.tags,
      project_id: p.project_id,
    })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    if (editing) {
      await supabase.from('problems').update(form).eq('id', editing.id)
    } else {
      await supabase.from('problems').insert(form)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (p: Problem) => {
    if (!confirm(`Delete problem "${p.title}"?`)) return
    await supabase.from('problems').delete().eq('id', p.id)
    refresh()
  }

  return (
    <div>
      <PageHeader
        emoji="📒"
        title="Problem Inbox"
        description="Capture every frustration you observe — fast. Details can come later."
      >
        {/* Quick capture bar */}
        <form onSubmit={quickCapture} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Zap size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
            <input
              value={quick}
              onChange={(e) => setQuick(e.target.value)}
              placeholder="What frustrated you or someone else today? Press Enter to capture."
              className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-stone-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>
          <button type="submit" disabled={!quick.trim()} className={primaryBtnCls}>
            Capture
          </button>
        </form>
        <FilterBar
          search={search}
          onSearch={setSearch}
          statusOptions={STATUSES}
          status={status}
          onStatus={setStatus}
          searchPlaceholder="Search problems…"
        />
      </PageHeader>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji="📒"
          title={rows.length === 0 ? 'Inbox zero (for now)' : 'No matches'}
          hint={
            rows.length === 0
              ? 'Every good idea starts with a real frustration. Capture one above.'
              : 'Try a different search or filter.'
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {filtered.map((p) => (
            <li
              key={p.id}
              className="group rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className={`text-sm font-bold ${p.status === 'solved' ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                    {p.title}
                  </h3>
                  {p.context && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{p.context}</p>}
                </div>
                <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button onClick={() => openEdit(p)} className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700" aria-label="Edit">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(p)} className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <StatusBadge value={p.severity} colorMap={problemSeverityColors} />
                <StatusBadge value={p.status} colorMap={problemStatusColors} />
                {projectName(p.project_id) && (
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                    📁 {projectName(p.project_id)}
                  </span>
                )}
                <TagList tags={p.tags} />
                <span className="ml-auto text-xs text-stone-400">{relativeTime(p.updated_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={modalOpen} title="Edit problem" onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <Field label="Title">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Context — where did you see this? who has it?">
            <textarea
              value={form.context}
              onChange={(e) => setForm({ ...form, context: e.target.value })}
              rows={4}
              className={textareaCls}
              placeholder="Describe the situation, who is affected, how they cope today…"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Severity">
              <OptionSelect value={form.severity} onChange={(v) => setForm({ ...form, severity: v as ProblemSeverity })} options={SEVERITIES} />
            </Field>
            <Field label="Status">
              <OptionSelect value={form.status} onChange={(v) => setForm({ ...form, status: v as ProblemStatus })} options={STATUSES} />
            </Field>
          </div>
          <Field label="Project (optional)">
            <ProjectSelect value={form.project_id} onChange={(v) => setForm({ ...form, project_id: v })} projects={projects} />
          </Field>
          <Field label="Tags">
            <TagInput value={form.tags} onChange={(tags) => setForm({ ...form, tags })} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button onClick={save} disabled={saving || !form.title.trim()} className={primaryBtnCls}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
