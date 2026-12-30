import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react'
import { createTheme, getContrastRatio, ThemeProvider } from '@mui/material'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import type { components } from '../../api/generated/openapi'
import TaskList from './TaskDashboard'

vi.mock('../../api/client', () => ({
  apiClient: { GET: vi.fn() },
}))

type Task = components['schemas']['Task']

const task: Task = {
  taskId: 7,
  title: 'Review API contract',
  description: 'Check the task routes.',
  status: 'InProgress',
  dueDate: '2026-02-01',
}

const taskWithoutDueDate: Task = {
  taskId: 8,
  title: 'Prepare notes',
  description: null,
  status: 'Pending',
  dueDate: null,
}

describe('TaskList', () => {
  beforeEach(() => {
    vi.mocked(apiClient.GET).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows loading while the task request is pending', () => {
    vi.mocked(apiClient.GET).mockReturnValue(
      new Promise<Awaited<ReturnType<typeof apiClient.GET>>>(() => {}),
    )

    render(
      <TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(/loading tasks/i)
    expect(apiClient.GET).toHaveBeenCalledWith('/api/tasks')
  })

  it('renders tasks and invokes add, edit, and delete callbacks', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [task, taskWithoutDueDate],
      response: new Response(),
    })
    const onAdd = vi.fn()
    const onEdit = vi.fn()
    const onDelete = vi.fn()

    render(
      <TaskList onAdd={onAdd} onEdit={onEdit} onDelete={onDelete} />,
    )

    expect(await screen.findByRole('table', { name: /tasks/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Title' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Due date' })).toBeInTheDocument()
    expect(screen.getByText('Review API contract')).toBeInTheDocument()
    expect(
      within(screen.getByRole('table')).getByText('In Progress'),
    ).toBeInTheDocument()
    expect(screen.getByText('Feb 1, 2026')).toBeInTheDocument()
    expect(screen.getByText('No due date')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /add task/i }))
    fireEvent.click(screen.getByRole('button', { name: /edit review api contract/i }))
    fireEvent.click(screen.getByRole('button', { name: /delete review api contract/i }))

    expect(onAdd).toHaveBeenCalledOnce()
    expect(onEdit).toHaveBeenCalledWith(7)
    expect(onDelete).toHaveBeenCalledWith(7, 'Review API contract')
  })

  it('shows dashboard totals, overdue count, and task descriptions', async () => {
    const today = new Date()
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')
    const tasks: Task[] = [
      task,
      {
        ...taskWithoutDueDate,
        taskId: 9,
        title: 'Completed old task',
        status: 'Completed',
        dueDate: '2000-01-01',
      },
      {
        ...taskWithoutDueDate,
        taskId: 10,
        title: 'Due today',
        dueDate: todayString,
      },
    ]
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: tasks,
      response: new Response(),
    })

    render(<TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)

    const summary = await screen.findByRole('group', { name: /task summary/i })
    expect(
      within(summary).getByRole('region', { name: 'Total tasks' }),
    ).toHaveTextContent('3')
    expect(
      within(summary).getByRole('region', { name: 'Overdue' }),
    ).toHaveTextContent('1')
    expect(screen.getByRole('columnheader', { name: 'Description' })).toBeInTheDocument()
    expect(screen.getByText('Check the task routes.')).toBeInTheDocument()
  })

  it('shows Pending instead of Overdue in the task-management summary', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [task, taskWithoutDueDate],
      response: new Response(),
    })

    render(
      <TaskList
        onAdd={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        summaryMode="management"
      />,
    )

    const summary = await screen.findByRole('group', { name: /task summary/i })
    expect(within(summary).getByRole('region', { name: 'Total tasks' })).toHaveTextContent('2')
    expect(within(summary).getByRole('region', { name: 'Completed' })).toHaveTextContent('0')
    expect(within(summary).getByRole('region', { name: 'In Progress' })).toHaveTextContent('1')
    expect(within(summary).getByRole('region', { name: 'Pending' })).toHaveTextContent('1')
    expect(within(summary).queryByRole('region', { name: 'Overdue' })).not.toBeInTheDocument()
  })

  it.each([
    ['dashboard', ['Total tasks', 'In Progress', 'Completed', 'Overdue']],
    ['management', ['Total tasks', 'Completed', 'In Progress', 'Pending']],
  ] as const)('keeps %s summary text readable in dark mode', async (summaryMode, labels) => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [],
      response: new Response(),
    })

    render(
      <ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
        <TaskList
          onAdd={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          summaryMode={summaryMode}
        />
      </ThemeProvider>,
    )

    await screen.findByText(/no tasks yet/i)
    for (const label of labels) {
      const card = screen.getByRole('region', { name: label })
      const background = getComputedStyle(card).backgroundColor
      for (const text of [within(card).getByText(label), within(card).getByText('0')]) {
        expect(getContrastRatio(getComputedStyle(text).color, background)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('searches title and description case-insensitively and reports no matches', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [task, taskWithoutDueDate],
      response: new Response(),
    })

    render(<TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)

    await screen.findByText('Review API contract')
    fireEvent.change(screen.getByRole('textbox', { name: 'Search tasks' }), {
      target: { value: 'CHECK THE TASK ROUTES' },
    })
    expect(screen.getByText('Review API contract')).toBeInTheDocument()
    expect(screen.queryByText('Prepare notes')).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox', { name: 'Search tasks' }), {
      target: { value: 'no matching task' },
    })
    expect(await screen.findByText(/no tasks match your search/i)).toBeInTheDocument()
  })

  it('sorts task rows by title and toggles direction', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [task, taskWithoutDueDate],
      response: new Response(),
    })

    render(<TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)

    await screen.findByText('Review API contract')
    const titleSort = screen.getByRole('button', { name: 'Title' })
    fireEvent.click(titleSort)
    let rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('Prepare notes')
    expect(rows[1]).toHaveTextContent('Review API contract')

    fireEvent.click(titleSort)
    rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('Review API contract')
    expect(rows[1]).toHaveTextContent('Prepare notes')
  })

  it('reloads tasks when the refresh token changes', async () => {
    vi.mocked(apiClient.GET)
      .mockResolvedValueOnce({ data: [task], response: new Response() })
      .mockResolvedValueOnce({
        data: [taskWithoutDueDate],
        response: new Response(),
      })

    const props = { onAdd: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() }
    const { rerender } = render(<TaskList {...props} refreshToken={0} />)

    expect(await screen.findByText('Review API contract')).toBeInTheDocument()
    rerender(<TaskList {...props} refreshToken={1} />)

    await waitFor(() =>
      expect(screen.getByText('Prepare notes')).toBeInTheDocument(),
    )
    expect(apiClient.GET).toHaveBeenCalledTimes(2)
  })

  it('shows an empty state when the API returns no tasks', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [],
      response: new Response(),
    })

    render(
      <TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />,
    )

    expect(
      await screen.findByText(/no tasks yet/i),
    ).toBeInTheDocument()
  })

  it('shows an error state when the API request fails', async () => {
    vi.mocked(apiClient.GET).mockResolvedValue({
      error: { title: 'Server error', status: 500 },
      response: new Response(null, { status: 500 }),
    })

    render(
      <TaskList onAdd={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(/unable to load tasks/i)
  })
})
