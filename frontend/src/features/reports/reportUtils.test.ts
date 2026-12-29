import { describe, expect, it } from 'vitest'
import type { components } from '../../api/generated/openapi'
import { buildTasksCsv, getOverdueTasks, groupTasksByDueDate } from './reportUtils'

type Task = components['schemas']['Task']

const task = (overrides: Partial<Task>): Task => ({
  taskId: 1,
  title: 'Review API',
  description: 'Check the request shape.',
  status: 'Pending',
  dueDate: '2026-12-28',
  ...overrides,
})

describe('report utilities', () => {
  it('excludes completed, today, and no-date tasks from overdue results', () => {
    const now = new Date(2026, 11, 29, 12)
    const tasks = [
      task({ taskId: 1 }),
      task({ taskId: 2, status: 'Completed' }),
      task({ taskId: 3, dueDate: '2026-12-29' }),
      task({ taskId: 4, dueDate: null }),
    ]

    expect(getOverdueTasks(tasks, now).map((item) => item.taskId)).toEqual([1])
  })

  it('groups due dates in ascending order and keeps no-date tasks in a final group', () => {
    const tasks = [
      task({ taskId: 1, dueDate: null }),
      task({ taskId: 2, dueDate: '2026-12-31' }),
      task({ taskId: 3, dueDate: '2026-12-28' }),
    ]

    expect(groupTasksByDueDate(tasks).map((group) => group.dueDate)).toEqual([
      '2026-12-28',
      '2026-12-31',
      null,
    ])
  })

  it('escapes CSV commas, quotes, and line breaks with the canonical five columns', () => {
    const csv = buildTasksCsv([
      task({
        title: 'Review, "API"',
        description: 'Line one\nLine two',
      }),
    ])

    expect(csv.split('\r\n')[0]).toBe(
      'TaskId,Title,Description,Status,DueDate',
    )
    expect(csv).toContain('"Review, ""API"""')
    expect(csv).toContain('"Line one\nLine two"')
    expect(csv).toContain('1,')
  })
})
