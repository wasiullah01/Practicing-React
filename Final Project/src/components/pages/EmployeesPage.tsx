import { memo, useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Eye, FilterX, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, ButtonLink, EmptyState, PageHeading, StatusBadge } from '../ui'
import { useEmployees } from '../../hooks/useEmployees'
import { useAuth } from '../../hooks/useAuth'
import { canCreateEmployees, canDeleteEmployees } from '../../lib/permissions'
import { departments } from '../../data/seed'
import type { Employee } from '../../types'

type SortField = 'name' | 'role' | 'joinedAt'
type SortDirection = 'asc' | 'desc'
const PAGE_SIZE = 8

const EmployeeRow = memo(function EmployeeRow({ employee, onDelete, allowDelete }: { employee: Employee; onDelete: (employee: Employee) => void; allowDelete: boolean }) {
  return (
    <tr className="group border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
      <td className="whitespace-nowrap px-5 py-3.5">
        <Link to={`/employees/${employee.id}`} className="flex items-center gap-3">
          <Avatar employee={employee} size="sm" />
          <span><span className="block text-xs font-semibold text-slate-800 group-hover:text-indigo-700">{employee.firstName} {employee.lastName}</span><span className="mt-1 block text-[11px] text-slate-400">{employee.email}</span></span>
        </Link>
      </td>
      <td className="whitespace-nowrap px-4 py-3.5"><span className="block text-xs font-medium text-slate-700">{employee.role}</span><span className="mt-1 block text-[11px] text-slate-400">{employee.department}</span></td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 md:table-cell">{employee.location}</td>
      <td className="whitespace-nowrap px-4 py-3.5"><StatusBadge status={employee.status} /></td>
      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 sm:table-cell">{new Date(`${employee.joinedAt}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
      <td className="px-3 py-3.5">
        <div className="flex justify-end gap-1">
          <Link to={`/employees/${employee.id}`} title="View employee" aria-label={`View ${employee.firstName} ${employee.lastName}`} className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600"><Eye size={15} /></Link>
          <Link to={`/employees/${employee.id}/edit`} title="Edit employee" aria-label={`Edit ${employee.firstName} ${employee.lastName}`} className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600"><Pencil size={15} /></Link>
          {allowDelete && <button title="Delete employee" aria-label={`Delete ${employee.firstName} ${employee.lastName}`} onClick={() => onDelete(employee)} className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-rose-600"><Trash2 size={15} /></button>}
        </div>
      </td>
    </tr>
  )
})

export default function EmployeesPage() {
  const { user } = useAuth()
  const { employees, loading, error, deleteEmployee } = useEmployees()
  const allowCreate = canCreateEmployees(user)
  const allowDelete = canDeleteEmployees(user)
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const departmentFilter = searchParams.get('department') ?? 'All departments'
  const requestedStatus = searchParams.get('status')
  const statusFilter = ['Active', 'On leave', 'Inactive'].includes(requestedStatus ?? '') ? requestedStatus! : 'All status'
  const joinedThisMonth = searchParams.get('joinedThisMonth') === 'true'
  const [monthStart] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = employees.filter((employee) => {
      const matchesQuery = !query || `${employee.firstName} ${employee.lastName} ${employee.email} ${employee.role} ${employee.department}`.toLowerCase().includes(query)
      const matchesDepartment = departmentFilter === 'All departments' || employee.department === departmentFilter
      const matchesStatus = statusFilter === 'All status' || employee.status === statusFilter
      const matchesJoinDate = !joinedThisMonth || new Date(`${employee.joinedAt}T12:00:00`) >= monthStart
      return matchesQuery && matchesDepartment && matchesStatus && matchesJoinDate
    })
    return result.sort((a, b) => {
      const left = sortField === 'name' ? `${a.firstName} ${a.lastName}` : a[sortField]
      const right = sortField === 'name' ? `${b.firstName} ${b.lastName}` : b[sortField]
      return left.localeCompare(right) * (sortDirection === 'asc' ? 1 : -1)
    })
  }, [employees, search, departmentFilter, statusFilter, joinedThisMonth, monthStart, sortField, sortDirection])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleEmployees = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function changeSort(field: SortField) {
    if (sortField === field) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
    else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleDelete = useCallback(async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This cannot be undone.`)) return
    try {
      await deleteEmployee(employee.id)
      toast.success(`${employee.firstName} ${employee.lastName} was removed.`)
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Unable to delete employee.')
    }
  }, [deleteEmployee])

  function sortButton(label: string, field: SortField) {
    const active = sortField === field
    const Icon = active ? sortDirection === 'asc' ? ArrowUp : ArrowDown : ArrowUpDown
    return <button type="button" onClick={() => changeSort(field)} className="inline-flex items-center gap-1 font-semibold hover:text-slate-700">{label}<Icon size={12} className={active ? 'text-indigo-600' : 'text-slate-300'} /></button>
  }

  return (
    <>
      <PageHeading eyebrow="Your people" title="Employees" description="Get to know the people behind the good work." action={allowCreate ? <ButtonLink to="/employees/new"><Plus size={16} /> Add employee</ButtonLink> : undefined} />
      {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-[300px]"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search people..." aria-label="Search employees" className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="department-filter">Filter by department</label>
            <select id="department-filter" value={departmentFilter} onChange={(event) => { const next = new URLSearchParams(searchParams); if (event.target.value === 'All departments') next.delete('department'); else next.set('department', event.target.value); setSearchParams(next); setPage(1) }} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50">
              <option>All departments</option>{departments.map((department) => <option key={department.name}>{department.name}</option>)}
            </select>
            <label className="sr-only" htmlFor="status-filter">Filter by status</label>
            <select id="status-filter" value={statusFilter} onChange={(event) => { const next = new URLSearchParams(searchParams); if (event.target.value === 'All status') next.delete('status'); else next.set('status', event.target.value); setSearchParams(next); setPage(1) }} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50">
              <option>All status</option><option>Active</option><option>On leave</option><option>Inactive</option>
            </select>
            {joinedThisMonth && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">Joined this month</span>}
            {(search || statusFilter !== 'All status' || departmentFilter !== 'All departments' || joinedThisMonth) && <button type="button" onClick={() => { setSearch(''); setSearchParams({}); setPage(1) }} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100"><FilterX size={14} /> Clear</button>}
          </div>
        </div>

        {loading ? <div className="space-y-3 p-5" aria-label="Loading employees">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-50" />)}</div> : visibleEmployees.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[690px] text-left">
                <thead className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-400">
                  <tr><th className="px-5 py-3.5">{sortButton('Employee', 'name')}</th><th className="px-4 py-3.5">{sortButton('Role', 'role')}<span className="block pt-1 text-[9px] font-medium normal-case tracking-normal text-slate-400">Team</span></th><th className="hidden px-4 py-3.5 md:table-cell">Location</th><th className="px-4 py-3.5">Status</th><th className="hidden px-4 py-3.5 sm:table-cell">{sortButton('Joined', 'joinedAt')}</th><th className="px-3 py-3.5 text-right"><span className="sr-only">Actions</span><MoreHorizontal size={15} className="ml-auto" /></th></tr>
                </thead>
                <tbody>{visibleEmployees.map((employee) => <EmployeeRow key={employee.id} employee={employee} onDelete={handleDelete} allowDelete={allowDelete} />)}</tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
              <p className="text-xs text-slate-400">Showing <span className="font-semibold text-slate-700">{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)}</span> of <span className="font-semibold text-slate-700">{filtered.length}</span> employees</p>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={15} /></button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => <button type="button" key={pageNum} aria-label={`Page ${pageNum}`} aria-current={currentPage === pageNum ? 'page' : undefined} onClick={() => setPage(pageNum)} className={`h-8 min-w-8 rounded-md px-2 text-xs font-semibold ${currentPage === pageNum ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>{pageNum}</button>)}
                <button type="button" aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronRight size={15} /></button>
              </div>
            </div>
          </>
        ) : <EmptyState title="No people found" description="Try adjusting your search or filters, or add someone new to your team." action={allowCreate ? <ButtonLink to="/employees/new"><Plus size={15} /> Add employee</ButtonLink> : undefined} />}
      </section>
    </>
  )
}
