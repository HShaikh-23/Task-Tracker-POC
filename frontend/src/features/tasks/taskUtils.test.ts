import { describe, expect, it } from 'vitest'
import type { components } from '../../api/generated/openapi'
import { filterAndSortTasks, formatTaskDate, isOverdue } from './taskUtils'

type Task = components['schemas']['Task']

const tasks: Task[] = [
  {
    taskId: 1,
    title: 'Review API',
    description: 'Check the request shape.',
    status: 'InProgress',
    dueDate: '2026-12-28',
  },
  {
    taskId: 2,
    title: 'Write tests',
    description: null,
    status: 'Pending',
    dueDate: null,
  },
  {
    taskId: 3,
    title: 'Old completed task',
    description: null,
    status: 'Completed',
    dueDate: '2026-12-20',
  },
]

describe('task utilities', () => {
  it('counts overdue only when a non-completed task is due before the local day', () => {
    const now = new Date(2026, 11, 29, 12)

    expect(isOverdue(tasks[0], now)).toBe(true)
    expect(isOverdue(tasks[1], now)).toBe(false)
    expect(isOverdue(tasks[2], now)).toBe(false)
    expect(
      isOverdue(
        { ...tasks[0], dueDate: '2026-12-29' },
        now,
      ),
    ).toBe(false)
  })

  it('searches title and description and sorts due dates with missing dates last', () => {
    expect(filterAndSortTasks(tasks, 'REQUEST')).toEqual([tasks[0]])
    expect(
      filterAndSortTasks(tasks, '', 'dueDate', 'asc').map((task) => task.taskId),
    ).toEqual([3, 1, 2])
    expect(
      filterAndSortTasks(tasks, '', 'dueDate', 'desc').map((task) => task.taskId),
    ).toEqual([1, 3, 2])
    expect(
      filterAndSortTasks(tasks, '', 'status', 'asc').map((task) => task.status),
    ).toEqual(['Completed', 'InProgress', 'Pending'])
    expect(
      filterAndSortTasks(tasks, '', 'status', 'desc').map((task) => task.status),
    ).toEqual(['Pending', 'InProgress', 'Completed'])
  })

  it('formats date-only values without shifting calendar days', () => {
    expect(formatTaskDate('2026-12-22', 'MMM d, yyyy')).toMatch(/Dec 22, 2026/)
    expect(formatTaskDate('2026-12-22', 'MM/dd/yyyy')).toBe('12/22/2026')
    expect(formatTaskDate('2026-12-22', 'yyyy-MM-dd')).toBe('2026-12-22')
    expect(formatTaskDate(null, 'MMM d, yyyy')).toBe('No due date')
  })
})
