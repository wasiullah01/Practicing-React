import { Suspense, lazy, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { Toaster } from 'sonner'
import { AppShell } from './AppShell'
import { AuthProvider } from '../context/AuthContext'
import { EmployeeProvider } from '../context/EmployeeContext'
import { LeaveProvider } from '../context/LeaveContext'
import { useAuth } from '../hooks/useAuth'
import { isHrUser } from '../lib/permissions'
import type { UserRole } from '../types'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const EmployeesPage = lazy(() => import('./pages/EmployeesPage'))
const EmployeeFormPage = lazy(() => import('./pages/EmployeeFormPage'))
const EmployeeDetailsPage = lazy(() => import('./pages/EmployeeDetailsPage'))
const DepartmentsPage = lazy(() => import('./pages/DepartmentsPage'))
const EmployeeDashboardPage = lazy(() => import('./pages/EmployeeDashboardPage'))
const EmployeeLeavePage = lazy(() => import('./pages/EmployeeLeavePage'))
const HrLeavePage = lazy(() => import('./pages/HrLeavePage'))

function PageLoader() {
  return <div className="flex min-h-[50vh] items-center justify-center text-indigo-600"><LoaderCircle className="animate-spin" size={25} aria-label="Loading page" /></div>
}

function RequireRole({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function ProtectedRoutes() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={isHrUser(user) ? <DashboardPage /> : <EmployeeDashboardPage />} />
          <Route path="/employees" element={<RequireRole roles={['hr', 'hr_assistant']}><EmployeesPage /></RequireRole>} />
          <Route path="/employees/new" element={<RequireRole roles={['hr']}><EmployeeFormPage /></RequireRole>} />
          <Route path="/employees/:id" element={<RequireRole roles={['hr', 'hr_assistant']}><EmployeeDetailsPage /></RequireRole>} />
          <Route path="/employees/:id/edit" element={<RequireRole roles={['hr', 'hr_assistant']}><EmployeeFormPage /></RequireRole>} />
          <Route path="/departments" element={<RequireRole roles={['hr', 'hr_assistant']}><DepartmentsPage /></RequireRole>} />
          <Route path="/leave" element={isHrUser(user) ? <HrLeavePage /> : <EmployeeLeavePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

function AppRoutes() {
  const { user, loading, error } = useAuth()
  if (loading) return <PageLoader />
  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Unable to restore your session</h1>
        <p className="max-w-md text-sm text-slate-600">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          Reload the app
        </button>
      </main>
    )
  }
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/*" element={<ProtectedRoutes />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <EmployeeProvider>
          <LeaveProvider>
            <AppRoutes />
            <Toaster position="bottom-right" richColors closeButton />
          </LeaveProvider>
        </EmployeeProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
