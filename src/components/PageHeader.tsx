import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { primaryBtnCls } from '../lib/ui'

interface PageHeaderProps {
  emoji: string
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  children?: ReactNode
}

export function PageHeader({ emoji, title, description, actionLabel, onAction, children }: PageHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-stone-900">
            <span>{emoji}</span>
            {title}
          </h1>
          <p className="mt-1 text-sm text-stone-500">{description}</p>
        </div>
        {actionLabel && onAction && (
          <button onClick={onAction} className={primaryBtnCls}>
            <Plus size={16} />
            {actionLabel}
          </button>
        )}
      </div>
      {children}
    </div>
  )
}
