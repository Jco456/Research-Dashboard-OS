import { statusLabel } from '../lib/meta'

interface StatusBadgeProps {
  value: string
  colorMap: Record<string, string>
}

export function StatusBadge({ value, colorMap }: StatusBadgeProps) {
  const cls = colorMap[value] ?? 'bg-stone-100 text-stone-600'
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {statusLabel(value)}
    </span>
  )
}
