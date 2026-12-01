import { beforeEach, describe, expect, it } from 'vitest'
import { leaveApi } from './leaveApi'

describe('leaveApi browser storage adapter', () => {
  beforeEach(() => window.localStorage.clear())

  it('creates pending requests and only allows one HR decision', async () => {
    const request = await leaveApi.create({
      employeeId: 'emp-1001',
      type: 'Vacation',
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      reason: 'Travel with family.',
    })

    expect(request.status).toBe('Pending')
    expect((await leaveApi.list())[0].id).toBe(request.id)

    const approved = await leaveApi.updateStatus(request.id, 'Approved')
    expect(approved.status).toBe('Approved')
    await expect(leaveApi.updateStatus(request.id, 'Rejected')).rejects.toThrow('already been reviewed')
  })

  it('reports missing requests', async () => {
    await expect(leaveApi.updateStatus('missing', 'Approved')).rejects.toThrow('Leave request not found.')
  })
})
