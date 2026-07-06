import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useRows } from '../hooks/useRows'
import type { VisionCategory, VisionGoal, VisionStatus } from '../lib/types'
import { visionStatusColors } from '../lib/meta'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import { MarkdownEditor, MarkdownView } from '../components/MarkdownEditor'
import { Field, OptionSelect } from '../components/FormFields'
import { formatDate, inputCls, primaryBtnCls, secondaryBtnCls } from '../lib/ui'

const STATUSES: VisionStatus[] = ['not_started', 'in_progress', 'achieved', 'revised']

const CATEGORY_META: Record<VisionCategory, { label: string; emoji: string; blurb: string }> = {
  university: { label: 'University', emoji: '🎓', blurb: 'Academic and campus goals' },
  startup: { label: 'Startup', emoji: '🚀', blurb: 'Venture and building goals' },
}

interface FormState {
  category: VisionCategory
  title: string
  body: string
  target_date: string
  status: VisionStatus
}

const emptyForm = (category: VisionCategory): FormState => ({
  category,
  title: '',
  body: '',
  target_date: '',
  status: 'not_started',
})

export function Vision() {
  const { rows, loading, refresh } = useRows<VisionGoal>('vision_goals', 'created_at', true)
  const [modalOpen, setModalOpen] = useState(false)
  const [viewing, setViewing] = useState<VisionGoal | null>(null)
  const [editing, setEditing] = useState<VisionGoal | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm('university'))
  const [saving, setSaving] = useState(false)

  const openCreate = (category: VisionCategory) => {
    setEditing(null)
    setForm(emptyForm(category))
    setModalOpen(true)
  }

  const openEdit = (g: VisionGoal) => {
    setViewing(null)
    setEditing(g)
    setForm({
      category: g.category,
      title: g.title,
      body: g.body,
      target_date: g.target_date ?? '',
      status: g.status,
    })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    const payload = { ...form, target_date: form.target_date || null }
    if (editing) {
      await supabase.from('vision_goals').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('vision_goals').insert(payload)
    }
    setSaving(false)
    setModalOpen(false)
    refresh()
  }

  const remove = async (g: VisionGoal) => {
    if (!confirm(`Delete goal "${g.title}"?`)) return
    setViewing(null)
    await supabase.from('vision_goals').delete().eq('id', g.id)
    refresh()
  }

  const renderColumn = (category: VisionCategory) => {
    const meta = CATEGORY_META[category]
    const goals = rows.filter((g) => g.category === category)
    return (
      <section key={category}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-stone-900">
            <span>{meta.emoji}</span> {meta.label}
            <span className="text-sm font-medium text-stone-400">· {meta.blurb}</span>
          </h2>
          <button
            onClick={() => openCreate(category)}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
          >
            <Plus size={13} /> Add goal
          </button>
        </div>
        {goals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-4 py-8 text-center text-sm text-stone-400">
            No {meta.label.toLowerCase()} goals yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {goals.map((g) => (
              <div
                key={g.id}
                onClick={() => setViewing(g)}
                className="group cursor-pointer rounded-xl border border-stone-200 bg-white p-4 shadow-sm hover:border-stone-300 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className={`text-sm font-bold ${g.status === 'achieved' ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                    {g.title}
                  </h3>
                  <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        openEdit(g)
                      }}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                      aria-label="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        remove(g)
                      }}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <StatusBadge value={g.status} colorMap={visionStatusColors} />
                  {g.target_date && (
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                      🗓 {formatDate(g.target_date)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    )
  }

  return (
    <div>
      <PageHeader
        emoji="🎯"
        title="Long-Term Vision"
        description="Where you are heading — university goals and startup goals, side by side."
      />

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="mb-6">
          <EmptyState
            emoji="🎯"
            title="No goals yet"
            hint="Write down where you want to be in 1, 3 and 5 years — for university and for your startup ambitions."
          />
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        {renderColumn('university')}
        {renderColumn('startup')}
      </div>

      {/* View modal */}
      <Modal open={!!viewing} title={viewing?.title ?? ''} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                {CATEGORY_META[viewing.category].emoji} {CATEGORY_META[viewing.category].label}
              </span>
              <StatusBadge value={viewing.status} colorMap={visionStatusColors} />
              {viewing.target_date && (
                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">
                  🗓 target: {formatDate(viewing.target_date)}
                </span>
              )}
            </div>
            {viewing.body ? <MarkdownView content={viewing.body} /> : <p className="text-sm text-stone-400">No notes yet.</p>}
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
      <Modal open={modalOpen} title={editing ? 'Edit goal' : 'New goal'} onClose={() => setModalOpen(false)} wide>
        <div className="space-y-4">
          <Field label="Title">
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="e.g. Win a national business case competition"
              autoFocus
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Category">
              <OptionSelect
                value={form.category}
                onChange={(v) => setForm({ ...form, category: v as VisionCategory })}
                options={['university', 'startup']}
              />
            </Field>
            <Field label="Status">
              <OptionSelect value={form.status} onChange={(v) => setForm({ ...form, status: v as VisionStatus })} options={STATUSES} />
            </Field>
            <Field label="Target date (optional)">
              <input
                type="date"
                value={form.target_date}
                onChange={(e) => setForm({ ...form, target_date: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Why this matters + progress notes (markdown)">
            <MarkdownEditor
              value={form.body}
              onChange={(body) => setForm({ ...form, body })}
              placeholder="Why do you want this? What does success look like? Log progress over time…"
              rows={6}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModalOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button onClick={save} disabled={saving || !form.title.trim()} className={primaryBtnCls}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add goal'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
