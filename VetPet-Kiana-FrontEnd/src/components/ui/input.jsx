import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

const Input = forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-10 w-full rounded-lg border border-mint-300 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-300',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:border-teal-500',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'aria-[invalid=true]:border-status-cancelada',
      className
    )}
    {...props}
  />
))
Input.displayName = 'Input'

export { Input }
