import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock3, Plus, UserRound } from 'lucide-react'
import { Avatar, ButtonLink, EmptyState, LeaveStatusBadge, PageHeading } from '../ui'
import { useAuth } from '../../hooks/useAuth'
import { useEmployees } from '../../hooks/useEmployees'
import { useLeaveRequests } from '../../hooks/useLeaveRequests'

export default function EmployeeDashboardPage() {
  const { user } = useAuth()
  const { employees, loading: employeesLoading, error: employeeError } = useEmployees()
  const { requests, loading: requestsLoading, error: requestError } = useLeaveRequests()
  const employee = employees.find((item) => item.id === user?.employeeId)
  const myRequests = requests.filter((request) => request.employeeId === user?.employeeId)
  const pendingCount = myRequests.filter((request) => request.status === 'Pending').length
  const decidedCount = myRequests.filter((request) => request.status !== 'Pending').length
  const recentRequests = myRequests.slice(0, 3)

  if (employeeError || requestError) {
    return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{employeeError ?? requestError}</div>
  }
  if (employeesLoading) return <div className="h-72 animate-pulse rounded-xl bg-white" />
  if (!employee) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Your employee profile could not be found. Please contact HR.</div>

  return (
    <>
      <PageHeading
        eyebrow="Your people portal"
        title={`Welcome, ${employee.firstName}`}
        description="Your work details and time away, all in one place."
        action={<ButtonLink to="/leave"><Plus size={16} /> Request leave</ButtonLink>}
      />

      <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar employee={employee} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-slate-900">{employee.firstName} {employee.lastName}</h2>
            <p className="mt-1 text-sm text-slate-500">{employee.role} <span className="mx-1.5 text-slate-300">·</span>{employee.department}</p>
            <p className="mt-1 text-xs text-slate-400">{employee.location} <span className="mx-1.5">·</span>{employee.email}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{employee.status}</div>
        </div>
      </section>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Clock3 size={19} /></span>
          <p className="mt-4 text-sm font-medium text-slate-500">Awaiting HR review</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{requestsLoading ? '—' : pendingCount}</p>
        </section>
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><CalendarDays size={19} /></span>
          <p className="mt-4 text-sm font-medium text-slate-500">Reviewed requests</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{requestsLoading ? '—' : decidedCount}</p>
        </section>
      </div>

      <section className="mt-5 rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div><h2 className="text-sm font-bold text-slate-900">Your recent leave</h2><p className="mt-1 text-xs text-slate-400">Requests and their latest status.</p></div>
          <Link to="/leave" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">View all <ArrowRight size={14} /></Link>
        </div>
        {requestsLoading ? <div className="m-5 h-28 animate-pulse rounded-lg bg-slate-50" /> : recentRequests.length ? (
          <div className="divide-y divide-slate-100 px-5 sm:px-6">
            {recentRequests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><UserRound size={16} /></span><div><p className="text-xs font-semibold text-slate-800">{request.type}</p><p className="mt-1 text-[11px] text-slate-400">{request.startDate} – {request.endDate}</p></div></div>
                <LeaveStatusBadge status={request.status} />
              </div>
            ))}
          </div>
        ) : <EmptyState title="No leave requests yet" description="When you need time away, send a request to HR and track its status here." action={<ButtonLink to="/leave"><Plus size={15} /> Request leave</ButtonLink>} />}
      </section>
    </>
  )
}
