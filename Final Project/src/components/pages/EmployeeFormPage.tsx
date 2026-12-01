import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, MapPin, Save, UserRound } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button, ButtonLink, PageHeading } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { departments } from '../../data/seed'
import type { EmployeeInput, EmployeeStatus } from '../../types'

const schema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters.'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters.'),
  email: z.email('Enter a valid work email.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.'),
  role: z.string().trim().min(2, 'Enter a job title.'),
  department: z.string().min(1, 'Choose a department.'),
  location: z.string().trim().min(2, 'Enter a location.'),
  status: z.enum(['Active', 'On leave', 'Inactive']),
  joinedAt: z.string().min(1, 'Choose a start date.'),
})

type FormValues = z.infer<typeof schema>

const fields = 'mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50'

export default function EmployeeFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { employees, loading, createEmployee, updateEmployee } = useEmployees()
  const employee = useMemo(() => employees.find((item) => item.id === id), [employees, id])
  const isEditing = Boolean(id)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '', lastName: '', email: '', phone: '', role: '',
      department: departments[0].name, location: '', status: 'Active',
      joinedAt: today,
    },
  })

  useEffect(() => {
    if (employee) reset({ ...employee })
  }, [employee, reset])

  const onSubmit = async (values: FormValues) => {
    const input: EmployeeInput = { ...values, status: values.status as EmployeeStatus }
    try {
      const saved = isEditing && id ? await updateEmployee(id, input) : await createEmployee(input)
      toast.success(isEditing ? 'Employee details updated.' : 'Welcome to the team!')
      navigate(`/employees/${saved.id}`)
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Unable to save employee.')
    }
  }

  if (loading && isEditing) return <div className="h-64 animate-pulse rounded-xl bg-white" />
  if (isEditing && !employee) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">We couldn’t find that employee. <Link className="font-semibold underline" to="/employees">Return to employees</Link></div>

  return (
    <>
      <Link to={isEditing && id ? `/employees/${id}` : '/employees'} className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"><ArrowLeft size={14} /> Back to {isEditing ? 'profile' : 'employees'}</Link>
      <PageHeading eyebrow={isEditing ? 'Employee details' : 'Grow your team'} title={isEditing ? 'Edit employee' : 'Add a new employee'} description={isEditing ? 'Keep their information up to date.' : 'A few details and they’re part of the team.'} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl">
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><UserRound size={17} /></span>
            <div><h2 className="text-sm font-bold text-slate-900">Personal information</h2><p className="mt-0.5 text-xs text-slate-400">The basics so everyone knows who’s who.</p></div>
          </div>
          <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 sm:p-7">
            <div><label htmlFor="firstName" className="text-xs font-semibold text-slate-700">First name <span className="text-rose-500">*</span></label><input id="firstName" autoComplete="given-name" {...register('firstName')} className={fields} placeholder="e.g. Olivia" />{errors.firstName && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.firstName.message}</p>}</div>
            <div><label htmlFor="lastName" className="text-xs font-semibold text-slate-700">Last name <span className="text-rose-500">*</span></label><input id="lastName" autoComplete="family-name" {...register('lastName')} className={fields} placeholder="e.g. Rhye" />{errors.lastName && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.lastName.message}</p>}</div>
            <div><label htmlFor="email" className="text-xs font-semibold text-slate-700">Work email <span className="text-rose-500">*</span></label><input id="email" type="email" autoComplete="email" {...register('email')} className={fields} placeholder="name@company.com" />{errors.email && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.email.message}</p>}</div>
            <div><label htmlFor="phone" className="text-xs font-semibold text-slate-700">Phone number <span className="text-rose-500">*</span></label><input id="phone" type="tel" autoComplete="tel" {...register('phone')} className={fields} placeholder="+1 (555) 000-0000" />{errors.phone && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.phone.message}</p>}</div>
          </div>
        </section>

        <section className="mt-5 rounded-xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><BriefcaseBusiness size={17} /></span>
            <div><h2 className="text-sm font-bold text-slate-900">Work information</h2><p className="mt-0.5 text-xs text-slate-400">Their role, team, and where the magic happens.</p></div>
          </div>
          <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 sm:p-7">
            <div><label htmlFor="role" className="text-xs font-semibold text-slate-700">Job title <span className="text-rose-500">*</span></label><input id="role" {...register('role')} className={fields} placeholder="e.g. Product Designer" />{errors.role && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.role.message}</p>}</div>
            <div><label htmlFor="department" className="text-xs font-semibold text-slate-700">Department <span className="text-rose-500">*</span></label><select id="department" {...register('department')} className={fields}>{departments.map((department) => <option key={department.name}>{department.name}</option>)}</select>{errors.department && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.department.message}</p>}</div>
            <div><label htmlFor="location" className="text-xs font-semibold text-slate-700">Location <span className="text-rose-500">*</span></label><div className="relative"><MapPin size={15} className="absolute left-3 top-1/2 mt-[3px] -translate-y-1/2 text-slate-400" /><input id="location" {...register('location')} className={`${fields} pl-9`} placeholder="e.g. San Francisco" /></div>{errors.location && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.location.message}</p>}</div>
            <div><label htmlFor="joinedAt" className="text-xs font-semibold text-slate-700">Start date <span className="text-rose-500">*</span></label><div className="relative"><CalendarDays size={15} className="pointer-events-none absolute left-3 top-1/2 mt-[3px] -translate-y-1/2 text-slate-400" /><input id="joinedAt" type="date" {...register('joinedAt')} className={`${fields} pl-9`} /></div>{errors.joinedAt && <p role="alert" className="mt-1 text-[11px] text-rose-600">{errors.joinedAt.message}</p>}</div>
            <div className="sm:col-span-2"><label htmlFor="status" className="text-xs font-semibold text-slate-700">Employment status</label><select id="status" {...register('status')} className={fields}><option>Active</option><option>On leave</option><option>Inactive</option></select></div>
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:px-7">
            <ButtonLink to={isEditing && id ? `/employees/${id}` : '/employees'} variant="secondary">Cancel</ButtonLink>
            <Button type="submit" disabled={isSubmitting}><Save size={15} /> {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add employee'}</Button>
          </div>
        </section>
      </form>
    </>
  )
}
