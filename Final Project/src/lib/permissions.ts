import type { User } from '../types'

export function isHrUser(user: User | null | undefined): boolean {
  return user?.role === 'hr' || user?.role === 'hr_assistant'
}

export function canCreateEmployees(user: User | null | undefined): boolean {
  return user?.role === 'hr'
}

export function canDeleteEmployees(user: User | null | undefined): boolean {
  return user?.role === 'hr'
}
