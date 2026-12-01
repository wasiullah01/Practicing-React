import { useContext } from 'react'
import { EmployeeContext } from '../context/employee-context'

export function useEmployees() {
  const context = useContext(EmployeeContext)
  if (!context) throw new Error('useEmployees must be used within EmployeeProvider')
  return context
}
