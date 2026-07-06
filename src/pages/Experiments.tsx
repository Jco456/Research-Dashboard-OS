import { NoteModulePage } from '../components/NoteModulePage'
import type { NoteModuleConfig } from '../components/NoteModulePage'

const config: NoteModuleConfig = {
  table: 'experiments',
  emoji: '🛠️',
  title: 'Tech Experiments',
  description: 'Things you tried with Cursor, AI, Supabase and friends — and what you learned.',
  itemName: 'experiment',
  emptyHint: 'Tried a new tool or technique? Log what you did and what you learned.',
  fields: [
    { kind: 'tags', column: 'tools', label: 'Tools used', placeholder: 'cursor, supabase, gpt…' },
    { kind: 'markdown', column: 'body', label: 'What you did (markdown)', placeholder: 'Setup, steps, code snippets…' },
    { kind: 'longtext', column: 'outcome', label: 'Outcome / learning', placeholder: 'What worked, what did not, what you would do differently.' },
    { kind: 'links', column: 'links', label: 'Useful links' },
  ],
}

export function Experiments() {
  return <NoteModulePage config={config} />
}
