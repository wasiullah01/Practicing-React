import type { LeaveRequest, LeaveRequestInput, LeaveStatus } from '../types'

export const LEAVE_STORAGE_KEY = 'northstar-leave-requests-v1'

function readRequests(): LeaveRequest[] {
  const saved = window.localStorage.getItem(LEAVE_STORAGE_KEY)
  if (!saved) {
    window.localStorage.setItem(LEAVE_STORAGE_KEY, JSON.stringify([]))
    return []
  }

  try {
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('Stored leave requests are invalid.')
    return parsed as LeaveRequest[]
  } catch (error) {
    window.localStorage.removeItem(LEAVE_STORAGE_KEY)
    throw new Error('Could not read saved leave requests.', { cause: error })
  }
}

function writeRequests(requests: LeaveRequest[]) {
  window.localStorage.setItem(LEAVE_STORAGE_KEY, JSON.stringify(requests))
}

export const leaveApi = {
  async list(): Promise<LeaveRequest[]> {
    return readRequests()
  },

  async create(input: LeaveRequestInput): Promise<LeaveRequest> {
    const requests = readRequests()
    const request: LeaveRequest = {
      ...input,
      id: `leave-${crypto.randomUUID().slice(0, 8)}`,
      status: 'Pending',
      requestedAt: new Date().toISOString(),
    }
    writeRequests([request, ...requests])
    return request
  },

  async updateStatus(id: string, status: Exclude<LeaveStatus, 'Pending'>): Promise<LeaveRequest> {
    const requests = readRequests()
    const current = requests.find((request) => request.id === id)
    if (!current) throw new Error('Leave request not found.')
    if (current.status !== 'Pending') throw new Error('This leave request has already been reviewed.')

    const updated = { ...current, status }
    writeRequests(requests.map((request) => request.id === id ? updated : request))
    return updated
  },
}
