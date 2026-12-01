import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from './AuthContext'
import { useAuth } from '../hooks/useAuth'

function AuthProbe() {
  const { user, loading } = useAuth()
  if (loading) return <p>Loading session</p>
  return <p>{user ? `${user.role}:${user.email}` : 'Signed out'}</p>
}

describe('AuthProvider session restoration', () => {
  it('discards an expired saved session', async () => {
    window.localStorage.setItem('northstar-session-v1', JSON.stringify({
      version: 1,
      user: { name: 'Alex Morgan', email: 'admin@northstar.io', role: 'hr' },
      expiresAt: Date.now() - 1,
    }))

    render(<AuthProvider><AuthProbe /></AuthProvider>)

    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem('northstar-session-v1')).toBeNull())
  })

  it('discards a saved session with an invalid HR identity', async () => {
    window.localStorage.setItem('northstar-session-v1', JSON.stringify({
      version: 1,
      user: { name: 'Not Alex Morgan', email: 'admin@northstar.io', role: 'hr' },
      expiresAt: Date.now() + 60_000,
    }))

    render(<AuthProvider><AuthProbe /></AuthProvider>)

    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem('northstar-session-v1')).toBeNull())
  })

  it('discards a saved employee session when the employee is inactive', async () => {
    window.localStorage.setItem('northstar-employees-v1', JSON.stringify([{
      id: 'emp-1001',
      firstName: 'Olivia',
      lastName: 'Rhye',
      email: 'olivia.rhye@northstar.io',
      phone: '',
      role: 'Product Designer',
      department: 'Design',
      location: 'San Francisco',
      status: 'Inactive',
      joinedAt: '2026-11-12',
    }]))
    window.localStorage.setItem('northstar-session-v1', JSON.stringify({
      version: 1,
      user: { name: 'Olivia Rhye', email: 'olivia.rhye@northstar.io', role: 'employee', employeeId: 'emp-1001' },
      expiresAt: Date.now() + 60_000,
    }))

    render(<AuthProvider><AuthProbe /></AuthProvider>)

    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem('northstar-session-v1')).toBeNull())
  })

  it('restores a valid HR session', async () => {
    window.localStorage.setItem('northstar-session-v1', JSON.stringify({
      version: 1,
      user: { name: 'Alex Morgan', email: 'admin@northstar.io', role: 'hr' },
      expiresAt: Date.now() + 60_000,
    }))

    render(<AuthProvider><AuthProbe /></AuthProvider>)

    expect(await screen.findByText('hr:admin@northstar.io')).toBeInTheDocument()
  })
})
