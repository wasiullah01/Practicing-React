import type { Department, Employee } from '../types'

export const departments: Department[] = [
  { name: 'Engineering', description: 'Building what’s next', color: 'violet', lead: 'Marcus Chen' },
  { name: 'Design', description: 'Making work feel effortless', color: 'pink', lead: 'Olivia Rhye' },
  { name: 'Marketing', description: 'Sharing our story', color: 'amber', lead: 'Phoenix Baker' },
  { name: 'People & Culture', description: 'Helping people thrive', color: 'emerald', lead: 'Lana Steiner' },
  { name: 'Sales', description: 'Growing together', color: 'blue', lead: 'Demi Wilkinson' },
  { name: 'Finance', description: 'Keeping us on track', color: 'cyan', lead: 'Candice Wu' },
]

export const seedEmployees: Employee[] = [
  { id: 'emp-1001', firstName: 'Olivia', lastName: 'Rhye', email: 'olivia.rhye@northstar.io', phone: '+1 (415) 555-0132', role: 'Product Designer', department: 'Design', location: 'San Francisco', status: 'Active', joinedAt: '2026-11-12' },
  { id: 'emp-1002', firstName: 'Phoenix', lastName: 'Baker', email: 'phoenix.baker@northstar.io', phone: '+1 (415) 555-0148', role: 'Marketing Manager', department: 'Marketing', location: 'New York', status: 'Active', joinedAt: '2026-11-04' },
  { id: 'emp-1003', firstName: 'Lana', lastName: 'Steiner', email: 'lana.steiner@northstar.io', phone: '+1 (415) 555-0161', role: 'People Partner', department: 'People & Culture', location: 'San Francisco', status: 'Active', joinedAt: '2025-08-21' },
  { id: 'emp-1004', firstName: 'Demi', lastName: 'Wilkinson', email: 'demi.wilkinson@northstar.io', phone: '+1 (212) 555-0191', role: 'Account Executive', department: 'Sales', location: 'New York', status: 'On leave', joinedAt: '2024-03-14' },
  { id: 'emp-1005', firstName: 'Candice', lastName: 'Wu', email: 'candice.wu@northstar.io', phone: '+1 (415) 555-0196', role: 'Finance Director', department: 'Finance', location: 'San Francisco', status: 'Active', joinedAt: '2023-10-02' },
  { id: 'emp-1006', firstName: 'Marcus', lastName: 'Chen', email: 'marcus.chen@northstar.io', phone: '+1 (206) 555-0104', role: 'Engineering Lead', department: 'Engineering', location: 'Seattle', status: 'Active', joinedAt: '2022-05-09' },
  { id: 'emp-1007', firstName: 'Natali', lastName: 'Craig', email: 'natali.craig@northstar.io', phone: '+1 (415) 555-0139', role: 'Software Engineer', department: 'Engineering', location: 'San Francisco', status: 'Active', joinedAt: '2025-02-17' },
  { id: 'emp-1008', firstName: 'Drew', lastName: 'Cano', email: 'drew.cano@northstar.io', phone: '+1 (212) 555-0182', role: 'Product Designer', department: 'Design', location: 'New York', status: 'Inactive', joinedAt: '2021-11-29' },
  { id: 'emp-1009', firstName: 'Andi', lastName: 'Lane', email: 'andi.lane@northstar.io', phone: '+1 (415) 555-0173', role: 'Recruiter', department: 'People & Culture', location: 'San Francisco', status: 'Active', joinedAt: '2025-07-07' },
  { id: 'emp-1010', firstName: 'Orlando', lastName: 'Diggs', email: 'orlando.diggs@northstar.io', phone: '+1 (206) 555-0157', role: 'Software Engineer', department: 'Engineering', location: 'Seattle', status: 'Active', joinedAt: '2024-09-16' },
  { id: 'emp-1011', firstName: 'Rylee', lastName: 'Goodman', email: 'rylee.goodman@northstar.io', phone: '+1 (212) 555-0118', role: 'Content Strategist', department: 'Marketing', location: 'New York', status: 'On leave', joinedAt: '2023-06-05' },
  { id: 'emp-1012', firstName: 'Khadija', lastName: 'Khan', email: 'khadija.khan@northstar.io', phone: '+1 (415) 555-0107', role: 'Sales Associate', department: 'Sales', location: 'San Francisco', status: 'Active', joinedAt: '2026-10-28' },
]
