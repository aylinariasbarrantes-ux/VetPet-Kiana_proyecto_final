import { cn } from '@/lib/utils'

export function Table({ className, ...props }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-mint-200 scrollbar-thin">
      <table className={cn('w-full text-sm', className)} {...props} />
    </div>
  )
}
export function TableHeader({ className, ...props }) {
  return <thead className={cn('bg-mint-100 text-ink-700', className)} {...props} />
}
export function TableBody({ className, ...props }) {
  return <tbody className={cn('divide-y divide-mint-100', className)} {...props} />
}
export function TableRow({ className, ...props }) {
  return <tr className={cn('hover:bg-mint-50/70 transition-colors', className)} {...props} />
}
export function TableHead({ className, ...props }) {
  return <th className={cn('px-4 py-3 text-left font-semibold whitespace-nowrap', className)} {...props} />
}
export function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3 align-middle', className)} {...props} />
}
