import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LEAVE_STORAGE_KEY, leaveApi } from '../lib/leaveApi'
import type { LeaveRequest, LeaveRequestInput, LeaveStatus } from '../types'
import { LeaveContext } from './leave-context'

export function LeaveProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== LEAVE_STORAGE_KEY) return
      leaveApi.list()
        .then((result) => {
          if (active) setRequests(result)
        })
        .catch((cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : 'Unable to sync leave requests.')
        })
    }

    window.addEventListener('storage', handleStorage)
    leaveApi.list()
      .then((result) => {
        if (active) setRequests(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load leave requests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const createRequest = useCallback(async (input: LeaveRequestInput) => {
    const created = await leaveApi.create(input)
    setRequests((current) => [created, ...current])
    return created
  }, [])

  const updateRequestStatus = useCallback(async (id: string, status: Exclude<LeaveStatus, 'Pending'>) => {
    const updated = await leaveApi.updateStatus(id, status)
    setRequests((current) => current.map((request) => request.id === id ? updated : request))
    return updated
  }, [])

  const value = useMemo(
    () => ({ requests, loading, error, createRequest, updateRequestStatus }),
    [requests, loading, error, createRequest, updateRequestStatus],
  )

  return <LeaveContext.Provider value={value}>{children}</LeaveContext.Provider>
}
