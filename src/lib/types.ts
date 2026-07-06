interface BaseRow {
  id: string
  user_id: string
  created_at: string
  updated_at: string
}

export type ProjectType = 'competition' | 'personal' | 'research' | 'other'
export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived'

export interface Project extends BaseRow {
  name: string
  type: ProjectType
  status: ProjectStatus
  description: string
}

export type ProblemSeverity = 'minor' | 'annoying' | 'painful'
export type ProblemStatus = 'new' | 'exploring' | 'parked' | 'solved'

export interface Problem extends BaseRow {
  title: string
  context: string
  severity: ProblemSeverity
  status: ProblemStatus
  tags: string[]
  project_id: string | null
}

export type IdeaStatus = 'spark' | 'exploring' | 'validated' | 'dropped'

export interface Idea extends BaseRow {
  title: string
  body: string
  status: IdeaStatus
  problem_id: string | null
  project_id: string | null
  tags: string[]
}

export interface ResearchNote extends BaseRow {
  industry: string
  title: string
  body: string
  links: string[]
  tags: string[]
  project_id: string | null
}

export interface WorkflowMap extends BaseRow {
  title: string
  domain: string
  body: string
  tags: string[]
  project_id: string | null
}

export interface Experiment extends BaseRow {
  title: string
  tools: string[]
  body: string
  outcome: string
  links: string[]
  project_id: string | null
}

export interface JournalEntry extends BaseRow {
  entry_date: string
  title: string
  shipped: string
  learned: string
  project_id: string | null
}

export type VisionCategory = 'university' | 'startup'
export type VisionStatus = 'not_started' | 'in_progress' | 'achieved' | 'revised'

export interface VisionGoal extends BaseRow {
  category: VisionCategory
  title: string
  body: string
  target_date: string | null
  status: VisionStatus
}
