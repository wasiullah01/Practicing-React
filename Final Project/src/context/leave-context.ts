import { createContext } from 'react'
import type { LeaveRequest, LeaveRequestInput, LeaveStatus } from '../types'

export interface LeaveContextValue {
  requests: LeaveRequest[]
  loading: boolean
  error: string | null
  createRequest: (input: LeaveRequestInput) => Promise<LeaveRequest>
  updateRequestStatus: (id: string, status: Exclude<LeaveStatus, 'Pending'>) => Promise<LeaveRequest>
}

export const LeaveContext = createContext<LeaveContextValue | null>(null)
