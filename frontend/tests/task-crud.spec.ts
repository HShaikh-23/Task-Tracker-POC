import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('creates, edits, and deletes a task through the UI', async ({ page }) => {
  const originalTitle = `CRUD check ${Date.now()}`
  const updatedTitle = `${originalTitle} updated`
  const taskListResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/tasks') &&
      response.request().method() === 'GET',
    { timeout: 20_000 },
  )

  await page.goto('/')
  expect((await taskListResponse).ok()).toBeTruthy()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toBeVisible()
  await expect(
    page.getByRole('row', { name: /Prepare kickoff agenda/ }),
  ).toBeVisible()
  await expect(
    page.getByRole('row', { name: /Review screen designs/ }),
  ).toBeVisible()
  await expect(
    page.getByRole('row', { name: /Set up local SQLite database/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Tasks' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Add task' })).toBeVisible()
  const taskSummary = page.getByRole('group', { name: 'Task summary' })
  await expect(taskSummary.locator('[aria-label="Pending"]')).toContainText('1')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Dashboard' }).click()

  await page.getByRole('button', { name: 'Add task' }).click()
  const dueDateInput = page.getByRole('textbox', { name: 'Due date' })
  expect(await dueDateInput.getAttribute('required')).toBeNull()
  await page.getByRole('textbox', { name: 'Title' }).fill('Discarded draft')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(
    page.getByRole('row', { name: /Discarded draft/ }),
  ).toHaveCount(0)

  await page.getByRole('button', { name: 'Add task' }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill(originalTitle)
  await page.getByRole('button', { name: 'Create task' }).click()

  const createdRow = page.getByRole('row', { name: new RegExp(originalTitle) })
  await expect(createdRow).toBeVisible()
  await expect(createdRow).toContainText('Pending')
  await expect(createdRow).toContainText('No due date')

  const detailedTitle = `${originalTitle} detailed`
  await page.getByRole('button', { name: 'Add task' }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill(detailedTitle)
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('Created with optional task details.')
  await page.getByRole('combobox', { name: 'Status' }).click()
  await page.getByRole('option', { name: 'In Progress' }).click()
  await page.getByRole('textbox', { name: 'Due date' }).fill('2026-12-30')
  await page.getByRole('button', { name: 'Create task' }).click()

  const detailedRow = page.getByRole('row', { name: new RegExp(detailedTitle) })
  await expect(detailedRow).toContainText('Created with optional task details.')
  await expect(detailedRow).toContainText('In Progress')
  await expect(detailedRow).toContainText('Dec 30, 2026')
  await page.getByRole('button', { name: `Delete ${detailedTitle}` }).click()
  await page.getByRole('button', { name: 'Confirm Delete' }).click()
  await expect(detailedRow).toHaveCount(0)

  await page.getByRole('button', { name: `Edit ${originalTitle}` }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill('Unsaved edit')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(createdRow).toBeVisible()

  await page.getByRole('button', { name: `Edit ${originalTitle}` }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill(updatedTitle)
  await page.getByRole('combobox', { name: 'Status' }).click()
  await expect(page.getByRole('option')).toHaveText([
    'Pending',
    'In Progress',
    'Completed',
  ])
  await page.getByRole('option', { name: 'Completed' }).click()
  await page.getByRole('textbox', { name: 'Due date' }).fill('2026-12-22')
  await page.getByRole('button', { name: 'Save changes' }).click()

  const updatedRow = page.getByRole('row', { name: new RegExp(updatedTitle) })
  await expect(updatedRow).toBeVisible()
  await expect(updatedRow).toContainText('Completed')
  await expect(updatedRow).toContainText('Dec 22, 2026')
  await page.reload()
  await expect(updatedRow).toBeVisible()

  await page.getByRole('button', { name: `Delete ${updatedTitle}` }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(
    'Are you sure you want to delete this task?',
  )
  await expect(dialog).toContainText(updatedTitle)
  await expect(
    dialog.getByRole('button', { name: 'Confirm Delete' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(updatedRow).toBeVisible()

  await page.getByRole('button', { name: `Delete ${updatedTitle}` }).click()
  await page.getByRole('button', { name: 'Confirm Delete' }).click()
  await expect(updatedRow).toHaveCount(0)
})

test('dashboard summarizes, searches, and sorts seeded tasks', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T12:00:00') })
  await page.goto('/')

  const summary = page.getByRole('group', { name: 'Task summary' })
  await expect(summary.locator('[aria-label="Total tasks"]')).toContainText('3')
  await expect(summary.locator('[aria-label="In Progress"]')).toContainText('1')
  await expect(summary.locator('[aria-label="Completed"]')).toContainText('1')
  await expect(summary.locator('[aria-label="Overdue"]')).toContainText('1')

  await page.getByRole('textbox', { name: 'Search tasks' }).fill('workbook-aligned')
  await expect(
    page.getByRole('row', { name: /Review screen designs/ }),
  ).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(2)

  await page.getByRole('textbox', { name: 'Search tasks' }).clear()
  await page.getByRole('button', { name: 'Title' }).click()
  const titles = await page.locator('tbody tr th').allTextContents()
  expect(titles).toEqual([
    'Prepare kickoff agenda',
    'Review screen designs',
    'Set up local SQLite database',
  ])
})

test('reports group tasks and export the overdue CSV', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-29T12:00:00') })
  await page.goto('/')
  await page.getByRole('button', { name: 'Reports' }).click()

  await expect(
    page.getByRole('row', { name: /Review screen designs/ }),
  ).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('overdue-tasks.csv')
  const csvPath = await download.path()
  if (!csvPath) {
    throw new Error('The overdue report download did not produce a file.')
  }
  const csv = await readFile(csvPath, 'utf8')
  expect(csv.split(/\r?\n/, 1)[0]).toBe(
    'TaskId,Title,Description,Status,DueDate',
  )
  expect(csv).toContain('Review screen designs')
  expect(csv).not.toContain('Prepare kickoff agenda')

  await page.getByRole('button', { name: 'By due date' }).click()
  await expect(
    page.getByRole('region', { name: 'Due date group Dec 28, 2026' }),
  ).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'No due date' }),
  ).toBeVisible()

  const [dateGroupDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ])
  expect(dateGroupDownload.suggestedFilename()).toBe('tasks-by-due-date.csv')
  const dateGroupCsvPath = await dateGroupDownload.path()
  if (!dateGroupCsvPath) {
    throw new Error('The due-date report download did not produce a file.')
  }
  const dateGroupCsv = await readFile(dateGroupCsvPath, 'utf8')
  expect(dateGroupCsv.split(/\r?\n/, 1)[0]).toBe(
    'TaskId,Title,Description,Status,DueDate',
  )
  expect(dateGroupCsv).toContain('Prepare kickoff agenda')
  expect(dateGroupCsv).toContain('Review screen designs')
  expect(dateGroupCsv).toContain('Set up local SQLite database')
})

test('settings persist date format and follow system theme', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Settings' }).click()

  await page.getByRole('combobox', { name: 'Date format' }).click()
  await page.getByRole('option', { name: 'yyyy-MM-dd' }).click()
  await page.getByRole('combobox', { name: 'Theme' }).click()
  await page.getByRole('option', { name: 'Dark' }).click()
  await expect(page.getByTestId('app-shell')).toHaveAttribute(
    'data-color-mode',
    'dark',
  )

  await page.reload()
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page.getByRole('combobox', { name: 'Date format' })).toHaveText(
    'yyyy-MM-dd',
  )
  await expect(page.getByRole('combobox', { name: 'Theme' })).toHaveText('Dark')

  await page.getByRole('combobox', { name: 'Theme' }).click()
  await page.getByRole('option', { name: 'System' }).click()
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.getByTestId('app-shell')).toHaveAttribute(
    'data-color-mode',
    'light',
  )
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.getByTestId('app-shell')).toHaveAttribute(
    'data-color-mode',
    'dark',
  )

  await page.getByRole('button', { name: 'Dashboard' }).click()
  await expect(
    page.getByRole('row', { name: /Prepare kickoff agenda/ }),
  ).toContainText('2026-12-31')
  await page.getByRole('button', { name: 'Reports' }).click()
  await page.getByRole('button', { name: 'By due date' }).click()
  await expect(
    page.getByRole('region', { name: 'Due date group 2026-12-28' }),
  ).toBeVisible()
})

test('deleting every seeded task remains empty after reload', async ({ page }) => {
  await page.goto('/')

  for (const title of [
    'Prepare kickoff agenda',
    'Review screen designs',
    'Set up local SQLite database',
  ]) {
    const row = page.getByRole('row', { name: new RegExp(title) })
    await page.getByRole('button', { name: `Delete ${title}` }).click()
    await page.getByRole('dialog').getByRole('button', {
      name: 'Confirm Delete',
    }).click()
    await expect(row).toHaveCount(0)
  }

  await expect(page.getByText('No tasks yet. Add a task to get started.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('No tasks yet. Add a task to get started.')).toBeVisible()
})
