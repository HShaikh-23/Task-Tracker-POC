import type { components } from '../../api/generated/openapi'
import { isOverdue } from '../tasks/taskUtils'

export type Task = components['schemas']['Task']
export type DueDateGroup = {
  dueDate: string | null
  tasks: Task[]
}

export function getOverdueTasks(tasks: Task[], now = new Date()): Task[] {
  return tasks.filter((task) => isOverdue(task, now))
}

export function groupTasksByDueDate(tasks: Task[]): DueDateGroup[] {
  const grouped = new Map<string | null, Task[]>()
  for (const task of tasks) {
    const group = grouped.get(task.dueDate) ?? []
    group.push(task)
    grouped.set(task.dueDate, group)
  }

  return [...grouped.entries()]
    .map(([dueDate, groupTasks]) => ({ dueDate, tasks: groupTasks }))
    .sort((left, right) => {
      if (left.dueDate === null) return right.dueDate === null ? 0 : 1
      if (right.dueDate === null) return -1
      return left.dueDate.localeCompare(right.dueDate)
    })
}

function escapeCsvField(value: string): string {
  return /[",\r\n]/.test(value)
    ? `"${value.replaceAll('"', '""')}"`
    : value
}

export function buildTasksCsv(tasks: Task[]): string {
  const rows = [
    ['TaskId', 'Title', 'Description', 'Status', 'DueDate'],
    ...tasks.map((task) => [
      String(task.taskId),
      task.title,
      task.description ?? '',
      task.status,
      task.dueDate ?? '',
    ]),
  ]

  return rows.map((row) => row.map(escapeCsvField).join(',')).join('\r\n')
}
