export type EmployeeStatus = 'Active' | 'On leave' | 'Inactive'
export type UserRole = 'hr' | 'hr_assistant' | 'employee'
export type LeaveType = 'Vacation' | 'Sick leave' | 'Personal' | 'Other'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'

export interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  department: string
  location: string
  status: EmployeeStatus
  joinedAt: string
}

export type EmployeeInput = Omit<Employee, 'id'>

export interface Department {
  name: string
  description: string
  color: string
  lead: string
}

export interface User {
  name: string
  email: string
  role: UserRole
  employeeId?: string
}

export interface LeaveRequest {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
  status: LeaveStatus
  requestedAt: string
}

export type LeaveRequestInput = Omit<LeaveRequest, 'id' | 'status' | 'requestedAt'>
