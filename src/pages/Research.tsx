import { NoteModulePage } from '../components/NoteModulePage'
import type { NoteModuleConfig } from '../components/NoteModulePage'

const config: NoteModuleConfig = {
  table: 'research_notes',
  emoji: '🏢',
  title: 'Industry Research',
  description: 'Notes on the domains you are exploring — markets, players, dynamics.',
  itemName: 'note',
  emptyHint: 'Pick an industry that interests you and write down what you learn.',
  fields: [
    { kind: 'text', column: 'industry', label: 'Industry / domain', placeholder: 'e.g. Logistics, EdTech, F&B', badge: true },
    { kind: 'markdown', column: 'body', label: 'Notes (markdown)', placeholder: 'Market size, key players, trends, open questions…' },
    { kind: 'links', column: 'links', label: 'Reference links' },
    { kind: 'tags', column: 'tags', label: 'Tags' },
  ],
}

export function Research() {
  return <NoteModulePage config={config} />
}
