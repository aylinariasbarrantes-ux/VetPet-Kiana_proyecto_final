import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', {
  variants: {
    variant: {
      default: 'bg-mint-200 text-teal-900',
      outline: 'border border-teal-300 text-teal-800 bg-white',
      success: 'bg-status-finalizada-bg text-status-finalizada',
      warning: 'bg-status-pendiente-bg text-status-pendiente',
      info: 'bg-status-confirmada-bg text-status-confirmada',
      purple: 'bg-status-proceso-bg text-status-proceso',
      danger: 'bg-status-cancelada-bg text-status-cancelada',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />
}
