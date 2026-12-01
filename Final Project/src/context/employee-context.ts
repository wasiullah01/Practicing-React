import { createContext } from 'react'
import type { Employee, EmployeeInput } from '../types'

export interface EmployeeContextValue {
  employees: Employee[]
  loading: boolean
  error: string | null
  createEmployee: (input: EmployeeInput) => Promise<Employee>
  updateEmployee: (id: string, input: EmployeeInput) => Promise<Employee>
  deleteEmployee: (id: string) => Promise<void>
}

export const EmployeeContext = createContext<EmployeeContextValue | null>(null)
