# Northstar HR

Northstar HR is a responsive employee and department management demo built with React, TypeScript, Vite, Tailwind CSS, and React Router. It includes separate HR and employee experiences, employee management, leave requests, and a dashboard.

> **Demo only:** This project currently has no backend. Authentication and app data are stored in browser `localStorage`, and the demo password is included in client-side code. Browser storage and client-side role checks can be changed by the user. Do not use real employee information or deploy this version as a secure HR system.

## Requirements

- Node.js and npm versions supported by the installed Vite release
- A modern browser
- Chromium for Playwright end-to-end tests

## Getting started

From the project directory, install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal. Vite supports hot module replacement while you edit the app.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| HR administrator | `admin@northstar.io` | `northstar` |
| HR assistant | `hr.assistant@northstar.io` | `northstar` |
| Employee | `olivia.rhye@northstar.io` | `northstar` |

All demo accounts use the password `northstar`. Other active employees in the demo roster can also sign in using their email address. Inactive and unknown employee emails are rejected. The login form does not pre-fill credentials.

### HR access levels

| Capability | HR administrator | HR assistant |
| --- | :---: | :---: |
| View employees and departments | Yes | Yes |
| Add employees | Yes | No |
| Edit existing employees | Yes | Yes |
| Delete employees | Yes | No |
| View and review leave requests | Yes | Yes |
| Approve or reject leave | Yes | Yes |

Employees can view their own leave history, submit requests, and see HR decisions. The app uses role-specific navigation and route guards to present these access levels.

## Features

### HR

- Dashboard with employee, active employee, department, and new-joiner metrics
- Search, department/status filters, sorting, and pagination for employees
- Create, view, edit, and delete employee records
- Department directory and headcount
- Review pending employee leave requests and approve or reject them
- Notifications for new joiners, pending leave, and employees on leave

### Employees

- Personal dashboard and leave-request history
- Submit leave requests with date and reason validation
- View pending, approved, and rejected request statuses
- Receive notifications when HR reviews a request

### Shared experience

- Role-specific navigation and client-side protected routes
- Responsive layout for desktop and mobile
- Loading, error, and empty states
- Toast notifications
- Lazy-loaded route pages
- Reduced-motion support for the animated notification bell
- Blue-and-white visual theme with consistent outlined icon tiles

## Project structure

```text
src/
  components/
    pages/       # Route-level screens
    App.tsx      # Routes and providers
    AppShell.tsx # Shared layout, navigation, and notifications
    ui.tsx       # Reusable UI components
  context/       # Authentication, employee, and leave state
  data/          # Demo seed data
  hooks/         # Context hooks
  lib/           # Browser-storage data adapters
  types.ts       # Shared TypeScript types
e2e/             # Playwright end-to-end tests
```

All React components are organized under `src/components`; route-level components are in `src/components/pages`.

## Demo data and authentication

The app stores the session, employee records, and leave requests in browser `localStorage`. HR administrator and HR assistant sessions expire after 30 minutes. Signing out is synchronized across tabs in the same browser profile. Employee accounts must be active in the roster to sign in.

These are demo safeguards only. The shared password and role logic are delivered to the browser, and a user can edit stored data or bypass client-side route guards. Session expiry in browser code does not provide server-enforced security. Do not rely on these demo roles to protect real employee information.

## Adding a backend

For production use, replace browser storage with a server-backed API and database. A suitable next step for this TypeScript project is an Express API with PostgreSQL:

1. Add a separate `server/` TypeScript application.
2. Create database tables and migrations for users, employees, departments, and leave requests.
3. Implement authentication and protected API routes.
4. Enforce roles and record ownership on the server for every request.
5. Update the frontend adapters in `src/lib/` to call the API instead of `localStorage`.
6. Store passwords only as secure server-side hashes and use secure, HttpOnly session cookies.
7. Add tests for unauthorized access, HR-only actions, and employee data boundaries.

Do not treat the current client-side route guards as API authorization. Never put real passwords, secrets, or production employee data in the frontend.

## Quality checks

```bash
npm run lint       # Static lint checks
npm test           # Vitest component and library tests
npm run build      # Type-check and create the production frontend bundle
npm run test:e2e   # Playwright browser tests
```

The Playwright configuration starts a local Vite server and runs tests in Chromium. End-to-end coverage includes employee and HR workflows, mobile navigation, cross-tab notifications, and the HR assistant permission limits. If Chromium is not installed, install it once:

```bash
npx playwright install chromium
```

To run the production bundle locally after building:

```bash
npm run preview
```
