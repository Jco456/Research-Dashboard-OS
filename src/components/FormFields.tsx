import type { ReactNode } from 'react'
import { labelCls, selectCls } from '../lib/ui'
import { statusLabel } from '../lib/meta'
import type { Project, Problem } from '../lib/types'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  )
}

interface OptionSelectProps {
  value: string
  onChange: (v: string) => void
  options: string[]
}

export function OptionSelect({ value, onChange, options }: OptionSelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`${selectCls} capitalize`}>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {statusLabel(opt)}
        </option>
      ))}
    </select>
  )
}

interface ProjectSelectProps {
  value: string | null
  onChange: (v: string | null) => void
  projects: Project[]
}

export function ProjectSelect({ value, onChange, projects }: ProjectSelectProps) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      className={selectCls}
    >
      <option value="">No project</option>
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  )
}

interface ProblemSelectProps {
  value: string | null
  onChange: (v: string | null) => void
  problems: Problem[]
}

export function ProblemSelect({ value, onChange, problems }: ProblemSelectProps) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      className={selectCls}
    >
      <option value="">Not linked to a problem</option>
      {problems.map((p) => (
        <option key={p.id} value={p.id}>
          {p.title}
        </option>
      ))}
    </select>
  )
}

interface LinksInputProps {
  value: string[]
  onChange: (links: string[]) => void
}

/** One URL per line. */
export function LinksInput({ value, onChange }: LinksInputProps) {
  return (
    <textarea
      value={value.join('\n')}
      onChange={(e) => onChange(e.target.value.split('\n'))}
      onBlur={(e) => onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean))}
      placeholder={'https://example.com\none link per line'}
      rows={3}
      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm placeholder:text-stone-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
    />
  )
}

export function LinkList({ links }: { links: string[] }) {
  if (!links.length) return null
  return (
    <ul className="space-y-1">
      {links.map((link) => (
        <li key={link}>
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm text-indigo-600 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {link}
          </a>
        </li>
      ))}
    </ul>
  )
}
