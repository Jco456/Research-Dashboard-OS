import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { textareaCls } from '../lib/ui'

interface MarkdownEditorProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}

/** Textarea with a Write / Preview toggle rendered above it. */
export function MarkdownEditor({ value, onChange, placeholder, rows = 8 }: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')

  return (
    <div>
      <div className="mb-2 inline-flex rounded-lg bg-stone-100 p-0.5">
        {(['write', 'preview'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
              tab === t ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'write' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? 'Supports markdown…'}
          rows={rows}
          className={textareaCls}
        />
      ) : (
        <div className="min-h-32 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3">
          {value.trim() ? (
            <MarkdownView content={value} />
          ) : (
            <p className="text-sm text-stone-400">Nothing to preview yet.</p>
          )}
        </div>
      )}
    </div>
  )
}

export function MarkdownView({ content }: { content: string }) {
  return (
    <div className="prose prose-sm prose-stone max-w-none prose-headings:font-bold prose-a:text-indigo-600">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  )
}
