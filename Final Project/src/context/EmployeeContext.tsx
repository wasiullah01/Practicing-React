import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { employeeApi } from '../lib/employeeApi'
import type { Employee, EmployeeInput } from '../types'
import { EmployeeContext } from './employee-context'

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    employeeApi.list()
      .then((result) => {
        if (active) setEmployees(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load employees.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const createEmployee = useCallback(async (input: EmployeeInput) => {
    const created = await employeeApi.create(input)
    setEmployees((current) => [created, ...current])
    return created
  }, [])

  const updateEmployee = useCallback(async (id: string, input: EmployeeInput) => {
    const updated = await employeeApi.update(id, input)
    setEmployees((current) => current.map((employee) => employee.id === id ? updated : employee))
    return updated
  }, [])

  const deleteEmployee = useCallback(async (id: string) => {
    await employeeApi.remove(id)
    setEmployees((current) => current.filter((employee) => employee.id !== id))
  }, [])

  const value = useMemo(
    () => ({ employees, loading, error, createEmployee, updateEmployee, deleteEmployee }),
    [employees, loading, error, createEmployee, updateEmployee, deleteEmployee],
  )

  return <EmployeeContext.Provider value={value}>{children}</EmployeeContext.Provider>
}
