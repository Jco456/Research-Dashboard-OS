// Central place for module names, routes, and status/severity color maps.

export interface ModuleDef {
  key: string
  label: string
  emoji: string
  path: string
  table: string
  description: string
}

export const MODULES: ModuleDef[] = [
  {
    key: 'problems',
    label: 'Problem Inbox',
    emoji: '📒',
    path: '/problems',
    table: 'problems',
    description: 'Every frustration you observe',
  },
  {
    key: 'ideas',
    label: 'Idea Lab',
    emoji: '💡',
    path: '/ideas',
    table: 'ideas',
    description: 'Possible solutions, not commitments',
  },
  {
    key: 'research',
    label: 'Industry Research',
    emoji: '🏢',
    path: '/research',
    table: 'research_notes',
    description: 'Notes on domains you are exploring',
  },
  {
    key: 'workflows',
    label: 'Workflow Maps',
    emoji: '🧩',
    path: '/workflows',
    table: 'workflow_maps',
    description: 'How work actually gets done',
  },
  {
    key: 'experiments',
    label: 'Tech Experiments',
    emoji: '🛠️',
    path: '/experiments',
    table: 'experiments',
    description: 'Things you learned with Cursor, AI, Supabase…',
  },
  {
    key: 'journal',
    label: 'Build Journal',
    emoji: '📈',
    path: '/journal',
    table: 'journal_entries',
    description: 'What you shipped and what you learned',
  },
  {
    key: 'vision',
    label: 'Long-Term Vision',
    emoji: '🎯',
    path: '/vision',
    table: 'vision_goals',
    description: 'Your university and startup goals',
  },
]

// Tailwind badge classes keyed by value, per domain.

export const problemSeverityColors: Record<string, string> = {
  minor: 'bg-stone-100 text-stone-600',
  annoying: 'bg-amber-100 text-amber-700',
  painful: 'bg-red-100 text-red-700',
}

export const problemStatusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700',
  exploring: 'bg-violet-100 text-violet-700',
  parked: 'bg-stone-100 text-stone-600',
  solved: 'bg-emerald-100 text-emerald-700',
}

export const ideaStatusColors: Record<string, string> = {
  spark: 'bg-amber-100 text-amber-700',
  exploring: 'bg-violet-100 text-violet-700',
  validated: 'bg-emerald-100 text-emerald-700',
  dropped: 'bg-stone-100 text-stone-500',
}

export const projectTypeColors: Record<string, string> = {
  competition: 'bg-orange-100 text-orange-700',
  personal: 'bg-sky-100 text-sky-700',
  research: 'bg-violet-100 text-violet-700',
  other: 'bg-stone-100 text-stone-600',
}

export const projectStatusColors: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  paused: 'bg-amber-100 text-amber-700',
  completed: 'bg-blue-100 text-blue-700',
  archived: 'bg-stone-100 text-stone-500',
}

export const visionStatusColors: Record<string, string> = {
  not_started: 'bg-stone-100 text-stone-600',
  in_progress: 'bg-blue-100 text-blue-700',
  achieved: 'bg-emerald-100 text-emerald-700',
  revised: 'bg-amber-100 text-amber-700',
}

export const visionCategoryColors: Record<string, string> = {
  university: 'bg-sky-100 text-sky-700',
  startup: 'bg-fuchsia-100 text-fuchsia-700',
}

export function statusLabel(value: string): string {
  return value.replace(/_/g, ' ')
}
