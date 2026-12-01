import { expect, test } from '@playwright/test'

test('sign in and add an employee', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-30T12:00:00') })
  await page.goto('/login')
  await page.getByLabel('Work email').fill('admin@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByRole('heading', { name: /good morning/i })).toBeVisible()
  await expect(page.getByText('9 active teammates')).toBeVisible()
  await expect(page.getByText('2 on leave · 1 inactive')).toBeVisible()
  await expect(page.getByRole('button', { name: /notifications/i }).locator('svg')).toHaveClass(/bell-ring/)

  await page.getByRole('link', { name: /^Employees/ }).click()
  await page.getByRole('button', { name: 'Role', exact: true }).click()
  await expect(page.locator('tbody tr').first()).toContainText('Demi Wilkinson')
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.getByText('Showing 9–12 of 12 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Previous page' }).click()
  await expect(page.getByText('Showing 1–8 of 12 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Page 1' }).click()

  await page.getByLabel('Search employees').fill('olivia.rhye@northstar.io')
  await expect(page.getByText('Showing 1–1 of 1 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Clear' }).click()
  await page.getByLabel('Filter by department').selectOption('Engineering')
  await expect(page.getByText('Showing 1–3 of 3 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Clear' }).click()

  await page.getByRole('button', { name: /notifications/i }).click()
  await expect(page.getByRole('dialog', { name: 'Notifications' })).toBeVisible()
  await page.getByRole('link', { name: /people are on leave/i }).click()
  await expect(page.getByLabel('Filter by status')).toHaveValue('On leave')
  await expect(page.getByText('Showing 1–2 of 2 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Clear' }).click()

  await page.getByRole('button', { name: /notifications/i }).click()
  await page.getByRole('link', { name: /new teammates this month/i }).click()
  await expect(page.getByText('Joined this month')).toBeVisible()
  await expect(page.getByText('Showing 1–2 of 2 employees')).toBeVisible()
  await page.getByRole('button', { name: 'Clear' }).click()

  await page.getByRole('button', { name: /notifications/i }).click()
  await page.getByRole('button', { name: /mark read/i }).click()
  await expect(page.getByText('No new updates right now.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Notifications' }).locator('svg')).not.toHaveClass(/bell-ring/)
  await page.getByRole('button', { name: 'Account menu' }).click()
  const accountPanel = page.getByRole('dialog', { name: 'Account details' })
  await expect(accountPanel).toBeVisible()
  await accountPanel.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()
  await page.getByLabel('Work email').fill('admin@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByRole('heading', { name: /good morning/i })).toBeVisible()

  await page.getByRole('link', { name: /add employee/i }).first().click()
  await page.getByLabel('First name').fill('Taylor')
  await page.getByLabel('Last name').fill('Jordan')
  await page.getByLabel('Work email').fill('taylor.jordan@northstar.io')
  await page.getByLabel('Phone number').fill('+1 (555) 010-0100')
  await page.getByLabel('Job title').fill('People Analyst')
  await page.getByLabel('Department').selectOption({ label: 'People & Culture' })
  await page.getByLabel('Location').fill('Seattle')
  await page.getByRole('button', { name: /add employee/i }).click()

  await expect(page.locator('h1')).toHaveText('Taylor Jordan')
  await expect(page.getByText('taylor.jordan@northstar.io')).toBeVisible()

  await page.getByRole('link', { name: 'Edit profile' }).click()
  await page.getByLabel('Job title').fill('Senior People Analyst')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Senior People Analyst', { exact: true })).toBeVisible()

  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: /delete/i }).click()
  await expect(page.getByRole('heading', { name: 'Employees' })).toBeVisible()
  await page.getByLabel('Search employees').fill('taylor.jordan@northstar.io')
  await expect(page.getByText('No people found')).toBeVisible()
})

test('mobile dashboard stays within the viewport and navigation works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/login')
  await page.getByLabel('Work email').fill('admin@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByRole('heading', { name: /good morning/i })).toBeVisible()

  const width = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }))
  expect(width.document).toBeLessThanOrEqual(width.viewport)

  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Departments' }).click()
  await expect(page.getByRole('heading', { name: 'Departments' })).toBeVisible()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('button', { name: 'Close menu' }).click()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('complementary').getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()
})

test('employees can request leave and HR can approve it', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Work email').fill('olivia.rhye@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByRole('heading', { name: 'Welcome, Olivia' })).toBeVisible()

  await page.goto('/employees/new')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Welcome, Olivia' })).toBeVisible()

  await page.getByRole('link', { name: 'My leave' }).click()
  await page.getByLabel('First day').fill('2026-12-10')
  await page.getByLabel('Last day').fill('2026-12-12')
  await page.getByLabel('Reason').fill('Visiting family out of town.')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.getByText('Pending', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Account menu' }).click()
  await page.getByRole('dialog', { name: 'Account details' }).getByRole('button', { name: 'Sign out' }).click()
  await page.getByLabel('Work email').fill('admin@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.getByRole('link', { name: 'Leave requests' }).click()

  const request = page.locator('article').filter({ hasText: 'Visiting family out of town.' })
  await expect(request).toContainText('Olivia Rhye')
  await expect(request).toContainText('3 days')
  await request.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Leave request approved.')).toBeVisible()
  await page.getByRole('button', { name: /^Approved/ }).click()
  await expect(request.getByText('Approved', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Account menu' }).click()
  await page.getByRole('dialog', { name: 'Account details' }).getByRole('button', { name: 'Sign out' }).click()
  await page.getByLabel('Work email').fill('olivia.rhye@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.getByRole('button', { name: /notifications/i }).click()
  await expect(page.getByText('Your vacation leave was approved')).toBeVisible()
  await page.getByRole('link', { name: 'My leave' }).click()
  await expect(page.getByText('Approved', { exact: true })).toBeVisible()
})

test('HR receives a notification when a leave request arrives in another tab', async ({ context }) => {
  const hrPage = await context.newPage()
  await hrPage.goto('/login')
  await hrPage.getByLabel('Work email').fill('admin@northstar.io')
  await hrPage.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await hrPage.getByRole('button', { name: /sign in/i }).click()
  await expect(hrPage.getByRole('heading', { name: /good morning/i })).toBeVisible()

  const secondTab = await context.newPage()
  await secondTab.goto('/')
  await expect(secondTab.getByRole('heading', { name: /good morning/i })).toBeVisible()
  await secondTab.evaluate(() => {
    localStorage.setItem('northstar-leave-requests-v1', JSON.stringify([{
      id: 'leave-cross-tab-test',
      employeeId: 'emp-1001',
      type: 'Vacation',
      startDate: '2026-12-20',
      endDate: '2026-12-20',
      reason: 'Taking a personal day.',
      status: 'Pending',
      requestedAt: new Date().toISOString(),
    }]))
  })

  await expect(hrPage.getByText('Olivia Rhye submitted a leave request.')).toBeVisible()
  await hrPage.getByRole('button', { name: /notifications/i }).click()
  await expect(hrPage.getByRole('link', { name: /leave request to review/i })).toBeVisible()
})

test('HR assistant can edit staff and review leave but cannot add or delete employees', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('northstar-leave-requests-v1', JSON.stringify([
      {
        id: 'leave-assistant-approve',
        employeeId: 'emp-1001',
        type: 'Vacation',
        startDate: '2027-01-10',
        endDate: '2027-01-11',
        reason: 'Assistant approval test request.',
        status: 'Pending',
        requestedAt: new Date().toISOString(),
      },
      {
        id: 'leave-assistant-reject',
        employeeId: 'emp-1002',
        type: 'Personal',
        startDate: '2027-01-20',
        endDate: '2027-01-20',
        reason: 'Assistant rejection test request.',
        status: 'Pending',
        requestedAt: new Date().toISOString(),
      },
    ]))
  })
  await page.goto('/login')
  await page.getByLabel('Work email').fill('hr.assistant@northstar.io')
  await page.getByRole('textbox', { name: 'Password' }).fill('northstar')
  await page.getByRole('button', { name: /sign in/i }).click()
  await expect(page.getByRole('heading', { name: /good morning, jordan/i })).toBeVisible()

  await page.getByRole('link', { name: /^Employees/ }).click()
  await expect(page.getByRole('link', { name: /add employee/i })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Delete / })).toHaveCount(0)
  await page.goto('/employees/emp-1001')
  await expect(page.getByRole('link', { name: 'Edit profile' })).toBeVisible()
  await expect(page.getByRole('button', { name: /delete/i })).toHaveCount(0)
  await page.goto('/employees/emp-1001/edit')
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeVisible()

  await page.goto('/employees/new')
  await expect(page).toHaveURL(/\/$/)
  await page.getByRole('link', { name: 'Leave requests' }).click()
  const approval = page.locator('article').filter({ hasText: 'Assistant approval test request.' })
  await approval.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByText('Leave request approved.')).toBeVisible()
  const rejection = page.locator('article').filter({ hasText: 'Assistant rejection test request.' })
  await rejection.getByRole('button', { name: 'Decline' }).click()
  await expect(page.getByText('Leave request rejected.')).toBeVisible()
})
