export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wide text-teal-600 mb-1">{eyebrow}</p>}
        <h1 className="font-display text-2xl sm:text-3xl text-teal-900">{title}</h1>
        {description && <p className="text-ink-500 mt-1 max-w-2xl text-sm sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
