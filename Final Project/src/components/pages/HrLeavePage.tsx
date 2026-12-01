import { useMemo, useState } from 'react'
import { CalendarDays, Check, Clock3, X } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, Button, EmptyState, LeaveStatusBadge, PageHeading } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { useLeaveRequests } from '../../hooks/useLeaveRequests'
import type { LeaveRequest, LeaveStatus } from '../../types'

type RequestFilter = LeaveStatus | 'All'
const filters: RequestFilter[] = ['Pending', 'Approved', 'Rejected', 'All']

function daysBetween(request: LeaveRequest) {
  const firstDay = new Date(`${request.startDate}T12:00:00`).getTime()
  const lastDay = new Date(`${request.endDate}T12:00:00`).getTime()
  return Math.round((lastDay - firstDay) / 86_400_000) + 1
}

function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function HrLeavePage() {
  const { employees } = useEmployees()
  const { requests, loading, error, updateRequestStatus } = useLeaveRequests()
  const [filter, setFilter] = useState<RequestFilter>('Pending')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const visibleRequests = useMemo(
    () => requests.filter((request) => filter === 'All' || request.status === filter),
    [requests, filter],
  )

  async function reviewRequest(request: LeaveRequest, status: Exclude<LeaveStatus, 'Pending'>) {
    setUpdatingId(request.id)
    try {
      await updateRequestStatus(request.id, status)
      toast.success(`Leave request ${status.toLowerCase()}.`)
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Unable to update leave request.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <>
      <PageHeading eyebrow="Time away" title="Leave requests" description="Review employee time-off requests and record a decision." />
      {error && <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter leave requests">
        {filters.map((status) => {
          const count = status === 'All' ? requests.length : requests.filter((request) => request.status === status).length
          return <button key={status} type="button" aria-pressed={filter === status} onClick={() => setFilter(status)} className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${filter === status ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{status}<span className={`rounded-full px-1.5 py-0.5 text-[10px] ${filter === status ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{count}</span></button>
        })}
      </div>

      {loading ? <div className="space-y-4">{Array.from({ length: 3 }, (_, index) => <div key={index} className="h-48 animate-pulse rounded-xl bg-white" />)}</div> : visibleRequests.length ? (
        <div className="space-y-4">
          {visibleRequests.map((request) => {
            const employee = employees.find((item) => item.id === request.employeeId)
            const days = daysBetween(request)
            return (
              <article key={request.id} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {employee && <Avatar employee={employee} />}
                    <div className="min-w-0"><h2 className="truncate text-sm font-bold text-slate-900">{employee ? `${employee.firstName} ${employee.lastName}` : 'Employee profile unavailable'}</h2><p className="mt-1 truncate text-xs text-slate-500">{employee?.role ?? 'Former employee'}{employee && ` · ${employee.department}`}</p></div>
                  </div>
                  <LeaveStatusBadge status={request.status} />
                </div>
                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                  <div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Leave type</p><p className="mt-1.5 text-xs font-semibold text-slate-700">{request.type}</p></div>
                  <div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Dates</p><p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"><CalendarDays size={13} className="text-slate-400" />{formatDate(request.startDate)} – {formatDate(request.endDate)}</p></div>
                  <div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Duration</p><p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"><Clock3 size={13} className="text-slate-400" />{days} {days === 1 ? 'day' : 'days'}</p></div>
                </div>
                <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Employee note</p><p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">{request.reason}</p></div>
                {request.status === 'Pending' && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="secondary" disabled={updatingId === request.id} onClick={() => reviewRequest(request, 'Rejected')}><X size={15} /> Decline</Button>
                    <Button type="button" disabled={updatingId === request.id} onClick={() => reviewRequest(request, 'Approved')}><Check size={15} /> Approve</Button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <EmptyState title={filter === 'Pending' ? 'No requests waiting' : `No ${filter.toLowerCase()} requests`} description={filter === 'Pending' ? 'New employee leave requests will appear here.' : 'Try a different status filter to see other requests.'} />
        </section>
      )}
    </>
  )
}
