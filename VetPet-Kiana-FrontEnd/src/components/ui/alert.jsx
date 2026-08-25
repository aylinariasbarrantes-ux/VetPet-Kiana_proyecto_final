import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const STYLES = {
  info: 'bg-status-confirmada-bg text-status-confirmada border-status-confirmada/20',
  warning: 'bg-status-pendiente-bg text-status-pendiente border-status-pendiente/20',
  success: 'bg-status-finalizada-bg text-status-finalizada border-status-finalizada/20',
  danger: 'bg-status-cancelada-bg text-status-cancelada border-status-cancelada/20',
}
const ICONS = { info: Info, warning: AlertTriangle, success: CheckCircle2, danger: AlertTriangle }

export function Alert({ variant = 'info', title, children, className }) {
  const Icon = ICONS[variant]
  return (
    <div className={cn('flex gap-3 rounded-lg border px-4 py-3 text-sm', STYLES[variant], className)}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  )
}
