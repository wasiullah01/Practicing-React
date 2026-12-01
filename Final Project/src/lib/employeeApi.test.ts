import { beforeEach, describe, expect, it } from 'vitest'
import { employeeApi } from './employeeApi'

describe('employeeApi browser storage adapter', () => {
  beforeEach(() => window.localStorage.clear())

  it('seeds the demo roster on first read and persists employee changes', async () => {
    const initial = await employeeApi.list()
    expect(initial.length).toBeGreaterThan(0)

    const input = {
      firstName: 'Taylor',
      lastName: 'Jordan',
      email: 'taylor.jordan@northstar.io',
      phone: '+1 555 010 0100',
      role: 'People Analyst',
      department: 'People & Culture',
      location: 'Seattle',
      status: 'Active' as const,
      joinedAt: '2026-11-30',
    }

    const created = await employeeApi.create(input)
    expect((await employeeApi.list()).some((employee) => employee.id === created.id)).toBe(true)

    const updated = await employeeApi.update(created.id, { ...input, role: 'Senior People Analyst' })
    expect(updated.role).toBe('Senior People Analyst')

    await employeeApi.remove(created.id)
    expect((await employeeApi.list()).some((employee) => employee.id === created.id)).toBe(false)
  })

  it('reports missing employee updates rather than silently succeeding', async () => {
    await expect(employeeApi.update('missing', {
      firstName: 'Taylor', lastName: 'Jordan', email: 'taylor@northstar.io',
      phone: '5550100', role: 'Analyst', department: 'Finance',
      location: 'Seattle', status: 'Active', joinedAt: '2026-11-30',
    })).rejects.toThrow('Employee not found.')
  })
})
