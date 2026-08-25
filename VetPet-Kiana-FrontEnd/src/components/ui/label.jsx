import { forwardRef } from 'react'
import * as LabelPrimitive from '@radix-ui/react-label'
import { cn } from '@/lib/utils'

const Label = forwardRef(({ className, required, children, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn('text-sm font-medium text-ink-700 mb-1 inline-block', className)}
    {...props}
  >
    {children}
    {required && <span className="text-status-cancelada ml-0.5">*</span>}
  </LabelPrimitive.Root>
))
Label.displayName = 'Label'

export { Label }
