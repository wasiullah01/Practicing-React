import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, Button, ButtonLink, PageHeading, StatusBadge } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { useAuth } from '../../hooks/useAuth'
import { canDeleteEmployees } from '../../lib/permissions'

export default function EmployeeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { employees, loading, deleteEmployee } = useEmployees()
  const employee = employees.find((item) => item.id === id)
  const allowDelete = canDeleteEmployees(user)

  async function handleDelete() {
    if (!employee || !window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) return
    try {
      await deleteEmployee(employee.id)
      toast.success('Employee removed.')
      navigate('/employees', { replace: true })
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Unable to delete employee.')
    }
  }

  if (loading) return <div className="h-72 animate-pulse rounded-xl bg-white" />
  if (!employee) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">We couldn’t find that employee. <Link className="font-semibold underline" to="/employees">Return to employees</Link></div>

  return (
    <>
      <Link to="/employees" className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={14} /> All employees</Link>
      <PageHeading eyebrow="Employee profile" title={`${employee.firstName} ${employee.lastName}`} description="A little more about the person behind the good work." action={<div className="flex gap-2">{allowDelete && <Button variant="secondary" onClick={handleDelete}><Trash2 size={15} /> <span className="hidden sm:inline">Delete</span></Button>}<ButtonLink to={`/employees/${employee.id}/edit`}><Pencil size={15} /> Edit profile</ButtonLink></div>} />

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-indigo-100 via-violet-50 to-sky-50 sm:h-36" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-9 flex flex-wrap items-end justify-between gap-4">
            <Avatar employee={employee} size="lg" />
            <StatusBadge status={employee.status} />
          </div>
          <div className="mt-4"><h2 className="text-xl font-bold text-slate-900">{employee.firstName} {employee.lastName}</h2><p className="mt-1 text-sm text-slate-500">{employee.role} <span className="mx-1.5 text-slate-300">·</span>{employee.department}</p></div>
          <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3"><span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Mail size={16} /></span><div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Work email</p><a href={`mailto:${employee.email}`} className="mt-1 block break-all text-xs font-medium text-slate-700 hover:text-indigo-600">{employee.email}</a></div></div>
            <div className="flex items-start gap-3"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><Phone size={16} /></span><div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Phone number</p><a href={`tel:${employee.phone}`} className="mt-1 block text-xs font-medium text-slate-700">{employee.phone}</a></div></div>
            <div className="flex items-start gap-3"><span className="rounded-lg bg-amber-50 p-2 text-amber-600"><MapPin size={16} /></span><div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Location</p><p className="mt-1 text-xs font-medium text-slate-700">{employee.location}</p></div></div>
            <div className="flex items-start gap-3"><span className="rounded-lg bg-sky-50 p-2 text-sky-600"><CalendarDays size={16} /></span><div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Start date</p><p className="mt-1 text-xs font-medium text-slate-700">{new Date(`${employee.joinedAt}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p></div></div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3"><span className="rounded-lg bg-violet-50 p-2 text-violet-600"><BriefcaseBusiness size={16} /></span><div><h2 className="text-sm font-bold text-slate-900">Role details</h2><p className="mt-1 text-xs text-slate-400">Current position and team information.</p></div></div>
        <dl className="mt-5 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Job title</dt><dd className="mt-1.5 text-sm font-medium text-slate-700">{employee.role}</dd></div>
          <div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Department</dt><dd className="mt-1.5 text-sm font-medium text-slate-700">{employee.department}</dd></div>
          <div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Employment status</dt><dd className="mt-1.5"><StatusBadge status={employee.status} /></dd></div>
        </dl>
      </section>
    </>
  )
}
