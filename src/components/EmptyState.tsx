interface EmptyStateProps {
  emoji: string
  title: string
  hint: string
}

export function EmptyState({ emoji, title, hint }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/60 py-16 text-center">
      <div className="mb-3 text-4xl">{emoji}</div>
      <h3 className="text-base font-bold text-stone-800">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500">{hint}</p>
    </div>
  )
}
