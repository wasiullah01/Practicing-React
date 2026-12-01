import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { employeeApi } from '../lib/employeeApi'
import type { User } from '../types'
import { AuthContext } from './auth-context'

const AUTH_KEY = 'northstar-session-v1'
const SESSION_DURATION_MS = 30 * 60 * 1000
const HR_EMAIL = 'admin@northstar.io'
const HR_NAME = 'Alex Morgan'
const HR_ASSISTANT_EMAIL = 'hr.assistant@northstar.io'
const HR_ASSISTANT_NAME = 'Jordan Lee'

interface StoredSession {
  version: 1
  user: User
  expiresAt: number
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  if (typeof candidate.name !== 'string' || typeof candidate.email !== 'string') return false
  if (candidate.role === 'hr') {
    return candidate.name === HR_NAME && candidate.email === HR_EMAIL && candidate.employeeId === undefined
  }
  if (candidate.role === 'hr_assistant') {
    return candidate.name === HR_ASSISTANT_NAME
      && candidate.email === HR_ASSISTANT_EMAIL
      && candidate.employeeId === undefined
  }
  return candidate.role === 'employee'
    && typeof candidate.employeeId === 'string'
    && candidate.employeeId.length > 0
    && candidate.email.trim() !== ''
    && candidate.name.trim() !== ''
}

async function readSession(): Promise<StoredSession | null> {
  const value = window.localStorage.getItem(AUTH_KEY)
  if (!value) return null

  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    window.localStorage.removeItem(AUTH_KEY)
    return null
  }

  if (typeof parsed !== 'object' || parsed === null) {
    window.localStorage.removeItem(AUTH_KEY)
    return null
  }

  const stored = parsed as Record<string, unknown>
  const storedUser = stored.user
  const expiresAt = stored.expiresAt
  if (stored.version !== 1 || typeof expiresAt !== 'number' || expiresAt <= Date.now() || !isUser(storedUser)) {
    window.localStorage.removeItem(AUTH_KEY)
    return null
  }

  if (storedUser.role === 'employee') {
    const employee = (await employeeApi.list()).find((item) =>
      item.id === storedUser.employeeId && item.email.toLowerCase() === storedUser.email.toLowerCase(),
    )
    if (!employee || employee.status === 'Inactive') {
      window.localStorage.removeItem(AUTH_KEY)
      return null
    }

    const expectedName = `${employee.firstName} ${employee.lastName}`
    if (storedUser.name !== expectedName) {
      window.localStorage.removeItem(AUTH_KEY)
      return null
    }
  }

  return { version: 1, user: storedUser, expiresAt }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const restoreVersion = useRef(0)
  const user = session?.user ?? null

  const restore = useCallback(async () => {
    const version = ++restoreVersion.current
    return readSession()
      .then((restored) => {
        if (version === restoreVersion.current) {
          setSession(restored)
          setError(null)
        }
      })
      .catch((cause: unknown) => {
        if (version === restoreVersion.current) {
          setSession(null)
          setError(cause instanceof Error ? cause.message : 'Unable to restore the saved session.')
        }
      })
      .finally(() => {
        if (version === restoreVersion.current) setLoading(false)
      })
  }, [])

  useEffect(() => {
    void restore()
    const handleStorage = (event: StorageEvent) => {
      if (event.key === AUTH_KEY || event.key === 'northstar-employees-v1') void restore()
    }
    window.addEventListener('storage', handleStorage)
    return () => {
      restoreVersion.current += 1
      window.removeEventListener('storage', handleStorage)
    }
  }, [restore])

  const signIn = useCallback(async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (password !== 'northstar') {
      throw new Error('Email or password is incorrect.')
    }

    let nextUser: User
    if (normalizedEmail === HR_EMAIL) {
      nextUser = { name: HR_NAME, email: HR_EMAIL, role: 'hr' }
    } else if (normalizedEmail === HR_ASSISTANT_EMAIL) {
      nextUser = { name: HR_ASSISTANT_NAME, email: HR_ASSISTANT_EMAIL, role: 'hr_assistant' }
    } else {
      const employee = (await employeeApi.list()).find((item) => item.email.toLowerCase() === normalizedEmail)
      if (!employee || employee.status === 'Inactive') {
        throw new Error('Email or password is incorrect.')
      }
      nextUser = {
        name: `${employee.firstName} ${employee.lastName}`,
        email: employee.email,
        role: 'employee',
        employeeId: employee.id,
      }
    }

    const nextSession: StoredSession = {
      version: 1,
      user: nextUser,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    setError(null)
    return nextUser
  }, [])

  const signOut = useCallback(() => {
    window.localStorage.removeItem(AUTH_KEY)
    setSession(null)
    setError(null)
  }, [])

  useEffect(() => {
    if (!session) return
    const timeout = window.setTimeout(signOut, Math.max(0, session.expiresAt - Date.now()))
    return () => window.clearTimeout(timeout)
  }, [session, signOut])

  const value = useMemo(
    () => ({ user, loading, error, signIn, signOut }),
    [user, loading, error, signIn, signOut],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
