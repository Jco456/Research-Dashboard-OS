import { NoteModulePage } from '../components/NoteModulePage'
import type { NoteModuleConfig } from '../components/NoteModulePage'

const config: NoteModuleConfig = {
  table: 'workflow_maps',
  emoji: '🧩',
  title: 'Workflow Maps',
  description: 'How work actually gets done — steps, tools, hand-offs, and where it hurts.',
  itemName: 'map',
  emptyHint: 'Map a real workflow you observed: who does what, in what order, with which tools.',
  fields: [
    { kind: 'text', column: 'domain', label: 'Domain / role', placeholder: 'e.g. Restaurant inventory, Student org events', badge: true },
    {
      kind: 'markdown',
      column: 'body',
      label: 'The workflow (markdown)',
      placeholder: '1. Step one…\n2. Step two…\n\n**Pain points:** …\n**Tools used:** …',
    },
    { kind: 'tags', column: 'tags', label: 'Tags' },
  ],
}

export function Workflows() {
  return <NoteModulePage config={config} />
}
