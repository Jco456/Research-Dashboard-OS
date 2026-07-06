import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { Project } from '../lib/types'
import { PageHeader } from './PageHeader'
import { FilterBar } from './FilterBar'
import { EmptyState } from './EmptyState'
import { Modal } from './Modal'
import { TagInput, TagList } from './TagInput'
import { MarkdownEditor, MarkdownView } from './MarkdownEditor'
import { Field, LinkList, LinksInput, ProjectSelect } from './FormFields'
import { inputCls, primaryBtnCls, relativeTime, secondaryBtnCls, textareaCls } from '../lib/ui'

/**
 * Config-driven page for the "document with extra fields" modules:
 * Industry Research, Workflow Maps and Tech Experiments.
 */
export type FieldDef =
  | { kind: 'text'; column: string; label: string; placeholder?: string; badge?: boolean }
  | { kind: 'longtext'; column: string; label: string; placeholder?: string }
  | { kind: 'markdown'; column: string; label: string; placeholder?: string }
  | { kind: 'tags'; column: string; label: string; placeholder?: string }
  | { kind: 'links'; column: string; label: string }

export interface NoteModuleConfig {
  table: string
  emoji: string
  title: string
  description: string
  itemName: string
  fields: FieldDef[]
  emptyHint: string
}

type Row = {
  id: string
  title: string
  project_id: string | null
  created_at: string
  updated_at: string
} & Record<string, unknown>

function emptyForm(config: NoteModuleConfig): Record<string, unknown> {
  const form: Record<string, unknown> = { title: '', project_id: null }
  for (const f of config.fields) {
    form[f.column] = f.kind === 'tags' || f.kind === 'links' ? [] : ''
  }
  return form
}

export function NoteModulePage({ config }: { config: NoteModuleConfig }) {
  const { rows, loading, refresh } = useRows<Row>(config.table)
  const { rows: projects } = useRows<Project>('projects', 'name', true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState<Row | null>(null)
  const [editing, setEditing] = useState<Row | null>(null)
  const [form, setForm] = useState<Record<string, unknown>>(emptyForm(config))
  const [saving, setSaving] = useState(false)

  const projectName = (id: string | null) => projects.find((p) => p.id === id)?.name

  const filtered = useMemo(() => {
    if (!search) return rows
    const q = search.toLowerCase()
    return rows.filter((row) => {
      if (row.title.toLowerCase().includes(q)) return true
      return config.fields.some((f) => {
        const val = row[f.column]
        if (typeof val === 'string') return val.toLowerCase().includes(q)
        if (Array.isArray(val)) return val.some((v) => String(v).toLowerCase().includes(q))
        return false
      })
    })
  }, [rows, search, config.fields])

  const badgeField = config.fields.find((f) => f.kind === 'text' && f.badge)
  const markdownField = config.fields.find((f) => f.kind === 'markdown')
  const tagsFields = config.fields.filter((f) => f.kind === 'tags')

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm(config))
    setModalOpen(true)
  }

  const openEdit = (row: Row) => {
    setViewing(null)
    setEditing(row)
    const next: Record<string, unknown> = { title: row.title, project_id: row.project_id }
    for (const f of config.fields) next[f.column] = row[f.column]
    setForm(next)
    setModalOpen(true)
  }

  const save = async () => {
    if (!String(form.title).trim()) return
    setSaving(true)
    if (editing) {
      await supabase.from(config.table).update(form).eq('id', editing.id)
    } else {
      await supabase.from(config.table).insert(form)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (row: Row) => {
    if (!confirm(`Delete "${row.title}"?`)) return
    setViewing(null)
    await supabase.from(config.table).delete().eq('id', row.id)
    refresh()
  }

  const renderFormField = (f: FieldDef) => {
    switch (f.kind) {
      case 'text':
        return (
          <input
            value={String(form[f.column] ?? '')}
            onChange={(e) => setForm({ ...form, [f.column]: e.target.value })}
            className={inputCls}
            placeholder={f.placeholder}
          />
        )
      case 'longtext':
        return (
          <textarea
            value={String(form[f.column] ?? '')}
            onChange={(e) => setForm({ ...form, [f.column]: e.target.value })}
            rows={3}
            className={textareaCls}
            placeholder={f.placeholder}
          />
        )
      case 'markdown':
        return (
          <MarkdownEditor
            value={String(form[f.column] ?? '')}
            onChange={(v) => setForm({ ...form, [f.column]: v })}
            placeholder={f.placeholder}
          />
        )
      case 'tags':
        return (
          <TagInput
            value={(form[f.column] as string[]) ?? []}
            onChange={(tags) => setForm({ ...form, [f.column]: tags })}
            placeholder={f.placeholder}
          />
        )
      case 'links':
        return (
          <LinksInput
            value={(form[f.column] as string[]) ?? []}
            onChange={(links) => setForm({ ...form, [f.column]: links })}
          />
        )
    }
  }

  return (
    <div>
      <PageHeader
        emoji={config.emoji}
        title={config.title}
        description={config.description}
        actionLabel={`New ${config.itemName}`}
        onAction={openCreate}
      >
        <FilterBar search={search} onSearch={setSearch} searchPlaceholder={`Search ${config.title.toLowerCase()}…`} />
      </PageHeader>

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji={config.emoji}
          title={rows.length === 0 ? `No ${config.itemName}s yet` : 'No matches'}
          hint={rows.length === 0 ? config.emptyHint : 'Try a different search.'}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((row) => (
            <div
              key={row.id}
              onClick={() => setViewing(row)}
              className="cursor-pointer rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-stone-900">{row.title}</h3>
                {badgeField && Boolean(row[badgeField.column]) && (
                  <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {String(row[badgeField.column])}
                  </span>
                )}
              </div>
              {markdownField && Boolean(row[markdownField.column]) && (
                <p className="mt-2 line-clamp-3 text-sm text-stone-500">{String(row[markdownField.column])}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {projectName(row.project_id) && (
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                    📁 {projectName(row.project_id)}
                  </span>
                )}
                {tagsFields.map((f) => (
                  <TagList key={f.column} tags={(row[f.column] as string[]) ?? []} />
                ))}
                <span className="ml-auto text-xs text-stone-400">{relativeTime(row.updated_at)}</span>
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
              {badgeField && Boolean(viewing[badgeField.column]) && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {String(viewing[badgeField.column])}
                </span>
              )}
              {projectName(viewing.project_id) && (
                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                  📁 {projectName(viewing.project_id)}
                </span>
              )}
              {tagsFields.map((f) => (
                <TagList key={f.column} tags={(viewing[f.column] as string[]) ?? []} />
              ))}
            </div>
            {config.fields
              .filter((f) => f.kind === 'markdown' || f.kind === 'longtext' || f.kind === 'links')
              .map((f) => {
                const val = viewing[f.column]
                const isEmpty = Array.isArray(val) ? val.length === 0 : !String(val ?? '').trim()
                if (isEmpty) return null
                return (
                  <div key={f.column}>
                    <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{f.label}</div>
                    {f.kind === 'markdown' ? (
                      <MarkdownView content={String(val)} />
                    ) : f.kind === 'links' ? (
                      <LinkList links={(val as string[]) ?? []} />
                    ) : (
                      <p className="whitespace-pre-wrap text-sm text-stone-700">{String(val)}</p>
                    )}
                  </div>
                )
              })}
            <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
              <button
                onClick={() => remove(viewing)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition"
              >
                <Trash2 size={15} /> Delete
              </button>
              <button onClick={() => openEdit(viewing)} className={primaryBtnCls}>
                <Pencil size={15} /> Edit
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        title={editing ? `Edit ${config.itemName}` : `New ${config.itemName}`}
        onClose={() => setModalOpen(false)}
        wide
      >
        <div className="space-y-4">
          <Field label="Title">
            <input
              value={String(form.title ?? '')}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              autoFocus
            />
          </Field>
          {config.fields.map((f) => (
            <Field key={f.column} label={f.label}>
              {renderFormField(f)}
            </Field>
          ))}
          <Field label="Project (optional)">
            <ProjectSelect
              value={(form.project_id as string | null) ?? null}
              onChange={(v) => setForm({ ...form, project_id: v })}
              projects={projects}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button onClick={save} disabled={saving || !String(form.title).trim()} className={primaryBtnCls}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
