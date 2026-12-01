import { seedEmployees } from '../data/seed'
import type { Employee, EmployeeInput } from '../types'

const STORAGE_KEY = 'northstar-employees-v1'

function readEmployees(): Employee[] {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (!saved) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedEmployees))
    return seedEmployees
  }

  try {
    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('Stored employee data is invalid.')
    return parsed as Employee[]
  } catch (error) {
    window.localStorage.removeItem(STORAGE_KEY)
    throw new Error('Could not read saved employees. Reload to restore demo data.', { cause: error })
  }
}

function writeEmployees(employees: Employee[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees))
}

export const employeeApi = {
  async list(): Promise<Employee[]> {
    return readEmployees()
  },

  async create(input: EmployeeInput): Promise<Employee> {
    const employees = readEmployees()
    const employee: Employee = { ...input, id: `emp-${crypto.randomUUID().slice(0, 8)}` }
    writeEmployees([employee, ...employees])
    return employee
  },

  async update(id: string, input: EmployeeInput): Promise<Employee> {
    const employees = readEmployees()
    if (!employees.some((employee) => employee.id === id)) {
      throw new Error('Employee not found.')
    }

    const updated = employees.map((employee) => employee.id === id ? { ...input, id } : employee)
    writeEmployees(updated)
    return updated.find((employee) => employee.id === id)!
  },

  async remove(id: string): Promise<void> {
    const employees = readEmployees()
    if (!employees.some((employee) => employee.id === id)) {
      throw new Error('Employee not found.')
    }
    writeEmployees(employees.filter((employee) => employee.id !== id))
  },
}
