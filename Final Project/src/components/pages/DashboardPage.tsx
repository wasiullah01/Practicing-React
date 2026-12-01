import { memo, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, CalendarDays, CircleUserRound, Plus, UsersRound } from 'lucide-react'
import { Avatar, ButtonLink, MetricCard, PageHeading } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { useAuth } from '../../hooks/useAuth'
import { canCreateEmployees } from '../../lib/permissions'
import { departments } from '../../data/seed'

const RecentHire = memo(function RecentHire({ employee }: { employee: ReturnType<typeof useEmployees>['employees'][number] }) {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <Avatar employee={employee} size="sm" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{employee.firstName} {employee.lastName}</p><p className="mt-0.5 truncate text-xs text-slate-400">{employee.role} · {employee.department}</p></div>
      <span className="hidden text-[11px] text-slate-400 sm:block">{new Date(`${employee.joinedAt}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
    </div>
  )
})

export default function DashboardPage() {
  const { user } = useAuth()
  const { employees, loading, error } = useEmployees()
  const [monthStart] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [todayLabel] = useState(() => new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date()))
  const statusCounts = useMemo(() => {
    const counts = { Active: 0, 'On leave': 0, Inactive: 0 }
    for (const employee of employees) counts[employee.status] += 1
    return counts
  }, [employees])
  const active = statusCounts.Active
  const joiners = useMemo(() => {
    return employees.filter((employee) => new Date(`${employee.joinedAt}T12:00:00`) >= monthStart).length
  }, [employees, monthStart])
  const recentEmployees = useMemo(
    () => [...employees].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5),
    [employees],
  )
  const departmentStats = useMemo(() => {
    const activeByDepartment = new Map<string, number>()
    for (const employee of employees) {
      if (employee.status === 'Active') {
        activeByDepartment.set(employee.department, (activeByDepartment.get(employee.department) ?? 0) + 1)
      }
    }

    return departments.map((department) => ({
      ...department,
      count: activeByDepartment.get(department.name) ?? 0,
    })).sort((a, b) => b.count - a.count)
  }, [employees])
  const maxDepartmentCount = Math.max(1, ...departmentStats.map((department) => department.count))

  if (error) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>

  return (
    <>
      <PageHeading eyebrow={todayLabel} title={`Good morning, ${user?.name.split(' ')[0] ?? 'there'} 👋`} description="Here’s what’s happening with your people today." action={canCreateEmployees(user) ? <ButtonLink to="/employees/new"><Plus size={16} /> Add employee</ButtonLink> : undefined} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total employees" value={loading ? '—' : employees.length} note="Across all teams" icon={UsersRound} tone="indigo" />
        <MetricCard label="Active employees" value={loading ? '—' : active} note={loading ? 'Loading roster' : `${statusCounts['On leave']} on leave · ${statusCounts.Inactive} inactive`} icon={CircleUserRound} tone="emerald" />
        <MetricCard label="Departments" value={departments.length} note="Current organization" icon={BriefcaseBusiness} tone="amber" />
        <MetricCard label="New joiners" value={loading ? '—' : joiners} note="Joined this month" icon={CalendarDays} tone="blue" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-bold text-slate-900">Team overview</h2><p className="mt-1 text-xs text-slate-400">Active people across each department</p></div>
            <Link to="/departments" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">View teams <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-6 space-y-5">
            {departmentStats.map((department) => (
              <div key={department.name}>
                <div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-slate-700">{department.name}</span><span className="text-slate-400">{department.count} people</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.max(4, department.count / maxDepartmentCount * 100)}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400"><span className="h-2 w-2 rounded-full bg-indigo-500" /> {active} active teammates <span className="ml-auto">Across {departments.length} departments</span></div>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between">
            <div><h2 className="text-sm font-bold text-slate-900">Recently joined</h2><p className="mt-1 text-xs text-slate-400">A warm welcome to our newest people</p></div>
            <Link to="/employees" aria-label="View all employees" className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-indigo-600"><ArrowRight size={16} /></Link>
          </div>
          {loading ? <div className="mt-5 h-48 animate-pulse rounded-lg bg-slate-50" /> : recentEmployees.length ? <div className="mt-3 divide-y divide-slate-100">{recentEmployees.map((employee) => <RecentHire key={employee.id} employee={employee} />)}</div> : <p className="py-12 text-center text-sm text-slate-400">No employee records yet.</p>}
          <Link to="/employees/new" className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 py-2.5 text-xs font-semibold text-slate-500 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"><Plus size={14} /> Add someone new</Link>
        </section>
      </div>

      <section className="mt-5 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays size={17} /></span><div><h2 className="text-sm font-bold text-slate-900">A little heads-up</h2><p className="mt-0.5 text-xs text-slate-500">Remember to check in with your team this week.</p></div></div>
          <Link to="/employees" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">See your people <ArrowRight size={13} className="ml-1 inline" /></Link>
        </div>
      </section>
    </>
  )
}
