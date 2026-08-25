import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Spinner({ className, size = 20 }) {
  return <Loader2 size={size} className={cn('animate-spin text-teal-600', className)} />
}

export function LoadingBlock({ label = 'Cargando información…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-500">
      <Spinner size={28} />
      <p className="text-sm">{label}</p>
    </div>
  )
}
