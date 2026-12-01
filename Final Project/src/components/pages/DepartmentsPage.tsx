import { memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BriefcaseBusiness, UsersRound } from 'lucide-react'
import { PageHeading } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { departments } from '../../data/seed'

const departmentStyles: Record<string, { icon: string; tag: string; meter: string }> = {
  violet: { icon: 'bg-violet-50 text-violet-600', tag: 'bg-violet-50 text-violet-700', meter: 'bg-violet-500' },
  pink: { icon: 'bg-pink-50 text-pink-600', tag: 'bg-pink-50 text-pink-700', meter: 'bg-pink-500' },
  amber: { icon: 'bg-amber-50 text-amber-600', tag: 'bg-amber-50 text-amber-700', meter: 'bg-amber-500' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', tag: 'bg-emerald-50 text-emerald-700', meter: 'bg-emerald-500' },
  blue: { icon: 'bg-blue-50 text-blue-600', tag: 'bg-blue-50 text-blue-700', meter: 'bg-blue-500' },
  cyan: { icon: 'bg-cyan-50 text-cyan-600', tag: 'bg-cyan-50 text-cyan-700', meter: 'bg-cyan-500' },
}

const DepartmentCard = memo(function DepartmentCard({ department, count, total }: { department: typeof departments[number]; count: number; total: number }) {
  const styles = departmentStyles[department.color]
  return (
    <article className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles.icon}`}><BriefcaseBusiness size={19} /></span>
        <Link to={`/employees?department=${encodeURIComponent(department.name)}`} aria-label={`View ${department.name} employees`} className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-50 hover:text-indigo-600"><ArrowUpRight size={17} /></Link>
      </div>
      <h2 className="mt-5 text-base font-bold text-slate-900">{department.name}</h2>
      <p className="mt-1 text-xs text-slate-400">{department.description}</p>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"><UsersRound size={14} className="text-slate-400" />{count} <span className="font-normal text-slate-400">people</span></span>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles.tag}`}>Lead · {department.lead}</span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${styles.meter}`} style={{ width: `${total ? count / total * 100 : 0}%` }} /></div>
    </article>
  )
})

export default function DepartmentsPage() {
  const { employees, loading, error } = useEmployees()
  const activeEmployees = employees.filter((employee) => employee.status === 'Active')

  return (
    <>
      <PageHeading eyebrow="How we work together" title="Departments" description="Great work happens when the right people find each other." />
      {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Departments</p><p className="mt-1 text-lg font-bold text-slate-900">{departments.length}</p></div>
        <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Active team members</p><p className="mt-1 text-lg font-bold text-slate-900">{loading ? '—' : activeEmployees.length}</p></div>
      </div>
      {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{departments.map((department) => <div key={department.name} className="h-48 animate-pulse rounded-xl bg-white" />)}</div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => <DepartmentCard key={department.name} department={department} total={activeEmployees.length} count={activeEmployees.filter((employee) => employee.department === department.name).length} />)}
        </div>
      )}
    </>
  )
}
