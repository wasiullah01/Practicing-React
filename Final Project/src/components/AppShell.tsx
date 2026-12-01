import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Building2, CalendarDays, CheckCheck, ChevronDown, CircleUserRound, ClipboardCheck, LayoutDashboard, LogOut, Menu, UsersRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../hooks/useAuth'
import { useEmployees } from '../hooks/useEmployees'
import { useLeaveRequests } from '../hooks/useLeaveRequests'
import { isHrUser } from '../lib/permissions'
import { Avatar, Button } from './ui'

const hrNavigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Employees', to: '/employees', icon: UsersRound },
  { label: 'Departments', to: '/departments', icon: Building2 },
  { label: 'Leave requests', to: '/leave', icon: ClipboardCheck },
]

const employeeNavigation = [
  { label: 'My dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'My leave', to: '/leave', icon: CalendarDays },
]

interface NotificationItem {
  id: string
  title: string
  description: string
  to: string
  kind: 'people' | 'leave'
}

function getPageTitle(path: string, role: string | undefined) {
  if (path === '/') return role === 'employee' ? 'My dashboard' : 'Dashboard'
  if (path === '/leave') return role === 'employee' ? 'My leave' : 'Leave requests'
  if (path.startsWith('/employees/new')) return 'Add employee'
  if (path.endsWith('/edit')) return 'Edit employee'
  if (path.startsWith('/employees/')) return 'Employee profile'
  if (path.startsWith('/employees')) return 'Employees'
  if (path.startsWith('/departments')) return 'Departments'
  return 'Northstar HR'
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const { employees } = useEmployees()
  const { requests, loading: leaveRequestsLoading } = useLeaveRequests()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activePanel, setActivePanel] = useState<'notifications' | 'account' | null>(null)
  const [notificationsRead, setNotificationsRead] = useState(false)
  const headerActionsRef = useRef<HTMLDivElement>(null)
  const knownPendingRequestsRef = useRef<Set<string> | null>(null)
  const previousNotificationKeyRef = useRef<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const title = getPageTitle(location.pathname, user?.role)
  const [monthStart] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const isHr = isHrUser(user)
  const roleLabel = user?.role === 'hr' ? 'HR administrator' : user?.role === 'hr_assistant' ? 'HR assistant' : 'Employee'
  const navigation = isHr ? hrNavigation : employeeNavigation
  const notifications = useMemo<NotificationItem[]>(() => {
    if (isHrUser(user)) {
      const newJoiners = employees.filter((employee) => new Date(`${employee.joinedAt}T12:00:00`) >= monthStart).length
      const pendingLeave = requests.filter((request) => request.status === 'Pending').length
      const onLeave = employees.filter((employee) => employee.status === 'On leave').length
      return [
        ...(newJoiners > 0 ? [{
          id: 'new-joiners',
          title: `${newJoiners} new ${newJoiners === 1 ? 'teammate' : 'teammates'} this month`,
          description: 'Meet the newest people on your team.',
          to: '/employees?joinedThisMonth=true',
          kind: 'people' as const,
        }] : []),
        ...(pendingLeave > 0 ? [{
          id: 'pending-leave',
          title: `${pendingLeave} leave ${pendingLeave === 1 ? 'request' : 'requests'} to review`,
          description: 'Approve or decline employee leave requests.',
          to: '/leave',
          kind: 'leave' as const,
        }] : []),
        ...(onLeave > 0 ? [{
          id: 'on-leave',
          title: `${onLeave} ${onLeave === 1 ? 'person is' : 'people are'} on leave`,
          description: 'View the current leave roster.',
          to: '/employees?status=On%20leave',
          kind: 'leave' as const,
        }] : []),
      ]
    }

    const ownRequests = requests.filter((request) => request.employeeId === user?.employeeId)
    const decisions = ownRequests.filter((request) => request.status !== 'Pending')
    if (decisions.length) {
      return decisions.map((request) => ({
        id: request.id,
        title: `Your ${request.type.toLowerCase()} leave was ${request.status.toLowerCase()}`,
        description: `${request.startDate} to ${request.endDate}`,
        to: '/leave',
        kind: 'leave',
      }))
    }
    return ownRequests.some((request) => request.status === 'Pending') ? [{
      id: 'pending-own-leave',
      title: 'Your leave request is awaiting review',
      description: 'We’ll let you know when HR responds.',
      to: '/leave',
      kind: 'leave',
    }] : []
  }, [employees, monthStart, requests, user])
  const unreadCount = notificationsRead ? 0 : notifications.length
  const notificationKey = notifications.map(({ id, title }) => `${id}:${title}`).join('|')

  useEffect(() => {
    if (leaveRequestsLoading) return
    const pending = requests.filter((request) => request.status === 'Pending')
    const pendingIds = new Set(pending.map((request) => request.id))
    const knownIds = knownPendingRequestsRef.current

    if (knownIds && isHrUser(user)) {
      for (const request of pending) {
        if (knownIds.has(request.id)) continue
        const employee = employees.find((item) => item.id === request.employeeId)
        toast.info(`${employee ? `${employee.firstName} ${employee.lastName}` : 'An employee'} submitted a leave request.`)
      }
    }
    knownPendingRequestsRef.current = pendingIds
  }, [employees, leaveRequestsLoading, requests, user])

  useEffect(() => {
    if (previousNotificationKeyRef.current !== null && previousNotificationKeyRef.current !== notificationKey) {
      setNotificationsRead(false)
    }
    previousNotificationKeyRef.current = notificationKey
  }, [notificationKey])

  function handleSignOut() {
    signOut()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    if (!activePanel) return

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !headerActionsRef.current?.contains(event.target)) {
        setActivePanel(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setActivePanel(null)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [activePanel])

  return (
    <div className="blue-theme min-h-screen text-slate-800">
      {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <NavLink to="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><span className="text-base font-black">n.</span></span>
            <span><span className="block text-[15px] font-bold tracking-tight text-slate-900">northstar</span><span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">people platform</span></span>
          </NavLink>
          <button className="rounded-md p-1 text-slate-500 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          <nav className="space-y-1">
            {navigation.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
              >
                {({ isActive }) => <><Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} /><span>{label}</span>{label === 'Employees' && isHr && <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 shadow-sm">{employees.length}</span>}</>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 p-4">
            <p className="text-xs font-semibold text-indigo-950">{isHr ? 'People-first, always.' : 'Take care of yourself.'}</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-indigo-900/60">{isHr ? 'Everything you need to help your people do their best work.' : 'Your leave details and requests are all in one place.'}</p>
            <div className="mt-4 flex -space-x-2">
              {['bg-violet-300', 'bg-amber-300', 'bg-emerald-300', 'bg-sky-300'].map((color, i) => <span key={color} className={`h-6 w-6 rounded-full border-2 border-indigo-50 ${color}`} aria-label={`Team member ${i + 1}`} />)}
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-indigo-50 bg-white text-[8px] font-bold text-indigo-600">+8</span>
            </div>
          </div>
          <button onClick={handleSignOut} className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-rose-600">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
            <div><p className="text-sm font-bold text-slate-900">{title}</p><p className="mt-0.5 hidden text-[11px] text-slate-400 sm:block">Good things happen when people come first.</p></div>
          </div>
          <div ref={headerActionsRef} className="flex items-center gap-3 sm:gap-5">
            <div className="relative">
              <button
                aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                aria-expanded={activePanel === 'notifications'}
                aria-controls="notifications-panel"
                onClick={() => setActivePanel((current) => current === 'notifications' ? null : 'notifications')}
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <Bell size={18} className={unreadCount > 0 ? 'bell-ring' : undefined} />
                {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />}
              </button>
              {activePanel === 'notifications' && (
                <section id="notifications-panel" role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-50 mt-3 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                    <div><h2 className="text-sm font-bold text-slate-900">Notifications</h2><p className="mt-0.5 text-[11px] text-slate-400">{unreadCount ? `${unreadCount} updates to review` : 'You’re all caught up'}</p></div>
                    {unreadCount > 0 && <button onClick={() => setNotificationsRead(true)} className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50"><CheckCheck size={14} /> Mark read</button>}
                  </div>
                  {!notificationsRead && notifications.map((notification) => (
                    <NavLink key={notification.id} to={notification.to} onClick={() => setActivePanel(null)} className="flex gap-3 border-b border-slate-100 px-4 py-3.5 last:border-0 hover:bg-slate-50">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">{notification.kind === 'people' ? <UsersRound size={15} /> : <CalendarDays size={15} />}</span>
                      <span><span className="block text-xs font-semibold text-slate-800">{notification.title}</span><span className="mt-1 block text-[11px] text-slate-500">{notification.description}</span></span>
                    </NavLink>
                  ))}
                  {(notificationsRead || unreadCount === 0) && <p className="px-4 py-8 text-center text-xs text-slate-500">No new updates right now.</p>}
                </section>
              )}
            </div>
            <span className="hidden h-8 border-l border-slate-200 sm:block" />
            <div className="relative">
              <button
                className="flex items-center gap-2.5 rounded-lg text-left"
                aria-label="Account menu"
                aria-expanded={activePanel === 'account'}
                aria-controls="account-panel"
                onClick={() => setActivePanel((current) => current === 'account' ? null : 'account')}
              >
                <span className="hidden sm:block"><span className="block text-xs font-semibold text-slate-800">{user?.name}</span><span className="mt-0.5 block text-[10px] text-slate-400">{roleLabel}</span></span>
                <Avatar employee={{ id: user?.email ?? 'guest', firstName: user?.name.split(' ')[0] ?? 'A', lastName: user?.name.split(' ')[1] ?? 'M' }} size="sm" />
                <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
              </button>
              {activePanel === 'account' && (
                <section id="account-panel" role="dialog" aria-label="Account details" className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center gap-3 border-b border-slate-100 p-4">
                    <Avatar employee={{ id: user?.email ?? 'guest', firstName: user?.name.split(' ')[0] ?? 'A', lastName: user?.name.split(' ')[1] ?? 'M' }} />
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p><p className="mt-0.5 truncate text-xs text-slate-500">{user?.email}</p><p className="mt-1 text-[10px] text-slate-400">{roleLabel}</p></div>
                  </div>
                  <div className="p-2">
                    <button onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"><CircleUserRound size={15} /> Sign out</button>
                  </div>
                </section>
              )}
            </div>
            <Button variant="ghost" className="hidden px-2 text-xs sm:inline-flex lg:hidden" onClick={handleSignOut}>Sign out</Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
