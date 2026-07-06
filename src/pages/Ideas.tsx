import { useMemo, useState } from 'react'
import { Link2, Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { Idea, IdeaStatus, Problem, Project } from '../lib/types'
import { ideaStatusColors } from '../lib/meta'
import { PageHeader } from '../components/PageHeader'
import { FilterBar } from '../components/FilterBar'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import { TagInput, TagList } from '../components/TagInput'
import { MarkdownEditor, MarkdownView } from '../components/MarkdownEditor'
import { Field, OptionSelect, ProblemSelect, ProjectSelect } from '../components/FormFields'
import { inputCls, primaryBtnCls, relativeTime, secondaryBtnCls } from '../lib/ui'

const STATUSES: IdeaStatus[] = ['spark', 'exploring', 'validated', 'dropped']

interface FormState {
  title: string
  body: string
  status: IdeaStatus
  problem_id: string | null
  project_id: string | null
  tags: string[]
}

const emptyForm: FormState = {
  title: '',
  body: '',
  status: 'spark',
  problem_id: null,
  project_id: null,
  tags: [],
}

export function Ideas() {
  const { rows, loading, refresh } = useRows<Idea>('ideas')
  const { rows: projects } = useRows<Project>('projects', 'name', true)
  const { rows: problems } = useRows<Problem>('problems', 'created_at', false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState<Idea | null>(null)
  const [editing, setEditing] = useState<Idea | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)

  const projectName = (id: string | null) => projects.find((p) => p.id === id)?.name
  const problemTitle = (id: string | null) => problems.find((p) => p.id === id)?.title

  const filtered = useMemo(
    () =>
      rows.filter((i) => {
        const q = search.toLowerCase()
        return (
          (!status || i.status === status) &&
          (!search ||
            i.title.toLowerCase().includes(q) ||
            i.body.toLowerCase().includes(q) ||
            i.tags.some((t) => t.includes(q)))
        )
      }),
    [rows, search, status],
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (i: Idea) => {
    setViewing(null)
    setEditing(i)
    setForm({
      title: i.title,
      body: i.body,
      status: i.status,
      problem_id: i.problem_id,
      project_id: i.project_id,
      tags: i.tags,
    })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    if (editing) {
      await supabase.from('ideas').update(form).eq('id', editing.id)
    } else {
      await supabase.from('ideas').insert(form)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (i: Idea) => {
    if (!confirm(`Delete idea "${i.title}"?`)) return
    setViewing(null)
    await supabase.from('ideas').delete().eq('id', i.id)
    refresh()
  }

  return (
    <div>
      <PageHeader
        emoji="💡"
        title="Idea Lab"
        description="Possible solutions, not commitments. Link ideas to the problems that sparked them."
        actionLabel="New idea"
        onAction={openCreate}
      >
        <FilterBar
          search={search}
          onSearch={setSearch}
          statusOptions={STATUSES}
          status={status}
          onStatus={setStatus}
          searchPlaceholder="Search ideas…"
        />
      </PageHeader>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji="💡"
          title={rows.length === 0 ? 'No ideas yet' : 'No matches'}
          hint={
            rows.length === 0
              ? 'Sparks are cheap — capture them here and validate later.'
              : 'Try a different search or filter.'
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((i) => (
            <div
              key={i.id}
              onClick={() => setViewing(i)}
              className="cursor-pointer rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-stone-900">{i.title}</h3>
                <StatusBadge value={i.status} colorMap={ideaStatusColors} />
              </div>
              {i.body && <p className="mt-2 line-clamp-3 text-sm text-stone-500">{i.body}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {problemTitle(i.problem_id) && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    <Link2 size={11} /> {problemTitle(i.problem_id)}
                  </span>
                )}
                {projectName(i.project_id) && (
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                    📁 {projectName(i.project_id)}
                  </span>
                )}
                <TagList tags={i.tags} />
                <span className="ml-auto text-xs text-stone-400">{relativeTime(i.updated_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View modal */}
      <Modal open={!!viewing} title={viewing?.title ?? ''} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge value={viewing.status} colorMap={ideaStatusColors} />
              {problemTitle(viewing.problem_id) && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  <Link2 size={11} /> solves: {problemTitle(viewing.problem_id)}
                </span>
              )}
              {projectName(viewing.project_id) && (
                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                  📁 {projectName(viewing.project_id)}
                </span>
              )}
              <TagList tags={viewing.tags} />
            </div>
            {viewing.body ? (
              <MarkdownView content={viewing.body} />
            ) : (
              <p className="text-sm text-stone-400">No notes yet.</p>
            )}
            <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
              <button onClick={() => remove(viewing)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition">
                <Trash2 size={15} /> Delete
              </button>
              <button onClick={() => openEdit(viewing)} className={primaryBtnCls}>
                <Pencil size={15} /> Edit
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit / create modal */}
      <Modal open={modalOpen} title={editing ? 'Edit idea' : 'New idea'} onClose={() => setModalOpen(false)} wide>
        <div className="space-y-4">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="One-line pitch of the idea"
              autoFocus
            />
          </Field>
          <Field label="Notes (markdown)">
            <MarkdownEditor value={form.body} onChange={(body) => setForm({ ...form, body })} placeholder="How would it work? Who is it for? Why now?" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Status">
              <OptionSelect value={form.status} onChange={(v) => setForm({ ...form, status: v as IdeaStatus })} options={STATUSES} />
            </Field>
            <Field label="Solves problem (optional)">
              <ProblemSelect value={form.problem_id} onChange={(v) => setForm({ ...form, problem_id: v })} problems={problems} />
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
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create idea'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
