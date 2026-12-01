import { memo, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, UsersRound } from 'lucide-react'
import type { Employee, EmployeeStatus, LeaveStatus } from '../types'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const buttonStyles: Record<ButtonVariant, string> = {
  primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 focus-visible:ring-indigo-500',
  secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-indigo-500',
  ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-indigo-500',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500',
}

function buttonClass(variant: ButtonVariant, className: string) {
  return `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${buttonStyles[variant]} ${className}`
}

export const Button = memo(function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button className={buttonClass(variant, className)} {...props} />
  )
})

export const ButtonLink = memo(function ButtonLink({ to, variant = 'primary', className = '', children }: { to: string; variant?: ButtonVariant; className?: string; children: ReactNode }) {
  return <Link to={to} className={buttonClass(variant, className)}>{children}</Link>
})

export const Avatar = memo(function Avatar({ employee, size = 'md' }: { employee: Pick<Employee, 'firstName' | 'lastName' | 'id'>; size?: 'sm' | 'md' | 'lg' }) {
  const colors = ['bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-emerald-100 text-emerald-700', 'bg-sky-100 text-sky-700', 'bg-rose-100 text-rose-700']
  const colorIndex = employee.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % colors.length
  const sizes = { sm: 'h-8 w-8 text-[11px]', md: 'h-10 w-10 text-xs', lg: 'h-16 w-16 text-lg' }
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${colors[colorIndex]} ${sizes[size]}`} aria-label={`${employee.firstName} ${employee.lastName}`}>
      {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
    </div>
  )
})

export const StatusBadge = memo(function StatusBadge({ status }: { status: EmployeeStatus }) {
  const styles: Record<EmployeeStatus, string> = {
    Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    'On leave': 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>
})

export const LeaveStatusBadge = memo(function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  const styles: Record<LeaveStatus, string> = {
    Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    Approved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>
})

export const PageHeading = memo(function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
})

export const MetricCard = memo(function MetricCard({ label, value, note, icon: Icon, tone = 'indigo' }: {
  label: string
  value: string | number
  note: string
  icon: typeof UsersRound
  tone?: 'indigo' | 'emerald' | 'amber' | 'blue'
}) {
  const iconTones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-sky-50 text-sky-600',
  }
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start">
        <div className={`icon-tile flex h-10 w-10 items-center justify-center rounded-lg ${iconTones[tone]}`}><Icon size={19} strokeWidth={1.8} /></div>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        <span className="text-xs text-slate-400">{note}</span>
      </div>
    </section>
  )
})

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400"><ArrowDownRight size={22} /></div>
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
