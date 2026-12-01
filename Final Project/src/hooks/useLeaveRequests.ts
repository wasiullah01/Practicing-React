import { useContext } from 'react'
import { LeaveContext } from '../context/leave-context'

export function useLeaveRequests() {
  const context = useContext(LeaveContext)
  if (!context) throw new Error('useLeaveRequests must be used within LeaveProvider')
  return context
}
