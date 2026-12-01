import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, FileClock, Send } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { EmptyState, LeaveStatusBadge, PageHeading } from '../ui'
import { useAuth } from '../../hooks/useAuth'
import { useLeaveRequests } from '../../hooks/useLeaveRequests'
import type { LeaveRequestInput } from '../../types'

const requestSchema = z.object({
  type: z.enum(['Vacation', 'Sick leave', 'Personal', 'Other']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date.'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose an end date.'),
  reason: z.string().trim().min(10, 'Please add a little more detail (at least 10 characters).'),
}).superRefine((request, context) => {
  const today = new Date().toISOString().slice(0, 10)
  if (request.startDate < today) {
    context.addIssue({ code: 'custom', path: ['startDate'], message: 'Start date cannot be in the past.' })
  }
  if (request.endDate < request.startDate) {
    context.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be on or after the start date.' })
  }
})

type FormValues = z.infer<typeof requestSchema>
const inputClass = 'mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50'

export default function EmployeeLeavePage() {
  const { user } = useAuth()
  const { requests, loading, error, createRequest } = useLeaveRequests()
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const myRequests = useMemo(
    () => requests.filter((request) => request.employeeId === user?.employeeId),
    [requests, user?.employeeId],
  )
  const { control, register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { type: 'Vacation', startDate: today, endDate: today, reason: '' },
  })
  const startDate = useWatch({ control, name: 'startDate' })

  const onSubmit = async (values: FormValues) => {
    if (!user?.employeeId) {
      toast.error('Your employee profile is missing. Please contact HR.')
      return
    }

    const hasDateConflict = myRequests.some((request) =>
      request.status !== 'Rejected' && values.startDate <= request.endDate && values.endDate >= request.startDate,
    )
    if (hasDateConflict) {
      setError('startDate', { message: 'You already have a pending or approved request that overlaps these dates.' })
      return
    }

    const input: LeaveRequestInput = { ...values, employeeId: user.employeeId }
    try {
      await createRequest(input)
      toast.success('Your leave request was sent to HR.')
      reset({ type: 'Vacation', startDate: today, endDate: today, reason: '' })
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Unable to send leave request.')
    }
  }

  return (
    <>
      <PageHeading eyebrow="Time away" title="My leave" description="Request time off and keep track of HR’s response." />
      {error && <div role="alert" className="mb-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><CalendarDays size={17} /></span>
            <div><h2 className="text-sm font-bold text-slate-900">Request time off</h2><p className="mt-0.5 text-xs text-slate-400">Your request will be sent to HR for review.</p></div>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 p-5 sm:p-6">
            <div><label htmlFor="leave-type" className="text-xs font-semibold text-slate-700">Leave type</label><select id="leave-type" {...register('type')} className={inputClass}><option>Vacation</option><option>Sick leave</option><option>Personal</option><option>Other</option></select></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="leave-start" className="text-xs font-semibold text-slate-700">First day <span className="text-rose-500">*</span></label><input id="leave-start" type="date" min={today} {...register('startDate')} className={inputClass} />{errors.startDate && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.startDate.message}</p>}</div>
              <div><label htmlFor="leave-end" className="text-xs font-semibold text-slate-700">Last day <span className="text-rose-500">*</span></label><input id="leave-end" type="date" min={startDate || today} {...register('endDate')} className={inputClass} />{errors.endDate && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.endDate.message}</p>}</div>
            </div>
            <div><label htmlFor="leave-reason" className="text-xs font-semibold text-slate-700">Reason <span className="text-rose-500">*</span></label><textarea id="leave-reason" rows={4} {...register('reason')} placeholder="Share any details HR should know..." className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" />{errors.reason && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.reason.message}</p>}</div>
            <button type="submit" disabled={isSubmitting || loading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50"><Send size={15} />{isSubmitting ? 'Sending…' : 'Send request'}</button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><FileClock size={17} /></span><div><h2 className="text-sm font-bold text-slate-900">Request history</h2><p className="mt-0.5 text-xs text-slate-400">{myRequests.length} total</p></div></div>
          </div>
          {loading ? <div className="m-5 h-36 animate-pulse rounded-lg bg-slate-50" /> : myRequests.length ? (
            <div className="divide-y divide-slate-100 px-5 sm:px-6">
              {myRequests.map((request) => (
                <article key={request.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-800">{request.type}</p><LeaveStatusBadge status={request.status} /></div>
                  <p className="mt-1.5 text-xs text-slate-500">{request.startDate} – {request.endDate}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{request.reason}</p>
                </article>
              ))}
            </div>
          ) : <EmptyState title="No requests yet" description="Your submitted leave requests will appear here." />}
        </section>
      </div>
    </>
  )
}
