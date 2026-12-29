import type { components } from '../../api/generated/openapi'

export type Task = components['schemas']['Task']
export type TaskDateFormat = 'MMM d, yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd'
export type TaskSortKey = 'title' | 'status' | 'dueDate'
export type SortDirection = 'asc' | 'desc'

export function isOverdue(task: Task, now = new Date()): boolean {
  if (!task.dueDate || task.status === 'Completed') {
    return false
  }

  const [year, month, day] = task.dueDate.split('-').map(Number)
  const dueDate = new Date(year, month - 1, day)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return dueDate < today
}

export function formatTaskDate(
  dateValue: string | null,
  format: TaskDateFormat,
): string {
  if (!dateValue) {
    return 'No due date'
  }

  if (format === 'yyyy-MM-dd') {
    return dateValue
  }

  const [year, month, day] = dateValue.split('-').map(Number)
  if (format === 'MM/dd/yyyy') {
    return `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`
  }

  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function filterAndSortTasks(
  tasks: Task[],
  query: string,
  sortKey?: TaskSortKey,
  direction: SortDirection = 'asc',
): Task[] {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filtered = tasks.filter((task) => {
    if (!normalizedQuery) {
      return true
    }

    return `${task.title}\n${task.description ?? ''}`
      .toLocaleLowerCase()
      .includes(normalizedQuery)
  })

  if (!sortKey) {
    return filtered
  }

  return [...filtered].sort((left, right) => {
    if (sortKey === 'dueDate') {
      if (left.dueDate === null) return right.dueDate === null ? 0 : 1
      if (right.dueDate === null) return -1
    }

    const leftValue = left[sortKey] ?? ''
    const rightValue = right[sortKey] ?? ''
    const comparison = String(leftValue).localeCompare(String(rightValue), undefined, {
      sensitivity: 'base',
    })
    if (comparison !== 0) {
      return direction === 'asc' ? comparison : -comparison
    }

    return left.taskId - right.taskId
  })
}
