import { PackageOpen } from 'lucide-react'

export function EmptyState({ icon: Icon = PackageOpen, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-mint-300 bg-mint-50 py-14 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mint-200 text-teal-700">
        <Icon size={22} />
      </div>
      <div>
        <p className="font-medium text-ink-900">{title}</p>
        {description && <p className="text-sm text-ink-500 mt-1 max-w-sm">{description}</p>}
      </div>
      {action}
    </div>
  )
}
