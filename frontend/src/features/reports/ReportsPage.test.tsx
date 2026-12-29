import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import type { components } from '../../api/generated/openapi'
import ReportsPage from './ReportsPage'

vi.mock('../../api/client', () => ({
  apiClient: { GET: vi.fn() },
}))

type Task = components['schemas']['Task']

const tasks: Task[] = [
  {
    taskId: 1,
    title: 'Overdue open task',
    description: 'Past due.',
    status: 'Pending',
    dueDate: '2000-01-01',
  },
  {
    taskId: 2,
    title: 'Completed task',
    description: null,
    status: 'Completed',
    dueDate: '2000-01-01',
  },
  {
    taskId: 3,
    title: 'No due date task',
    description: null,
    status: 'InProgress',
    dueDate: null,
  },
]

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.mocked(apiClient.GET).mockReset()
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: tasks,
      response: new Response(),
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('shows overdue tasks and excludes completed tasks and tasks without dates', async () => {
    render(<ReportsPage />)

    expect(await screen.findByText('Overdue open task')).toBeInTheDocument()
    expect(screen.queryByText('Completed task')).not.toBeInTheDocument()
    expect(screen.queryByText('No due date task')).not.toBeInTheDocument()
  })

  it('groups tasks by ascending due date and includes a no-date group', async () => {
    render(<ReportsPage />)
    await screen.findByText('Overdue open task')
    fireEvent.click(screen.getByRole('button', { name: /by due date/i }))

    const earlier = screen.getByRole('region', { name: /due date group jan 1, 2000/i })
    const noDate = screen.getByRole('region', { name: /no due date/i })
    expect(within(earlier).getByText('Overdue open task')).toBeInTheDocument()
    expect(within(earlier).getByText('Completed task')).toBeInTheDocument()
    expect(within(noDate).getByText('No due date task')).toBeInTheDocument()
  })

  it('shows an empty state and preserves the report controls', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [],
      response: new Response(),
    })

    render(<ReportsPage />)

    expect(await screen.findByText(/no overdue tasks/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeInTheDocument()
  })

  it('shows a clear error if tasks cannot be loaded', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      error: { title: 'Server error', status: 500 },
      response: new Response(null, { status: 500 }),
    })

    render(<ReportsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /unable to load report data/i,
    )
  })
})
