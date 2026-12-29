import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import type { components } from '../../api/generated/openapi'
import TaskForm from './TaskForm'

vi.mock('../../api/client', () => ({
  apiClient: {
    GET: vi.fn(),
    POST: vi.fn(),
    PUT: vi.fn(),
  },
}))

type Task = components['schemas']['Task']

const existingTask: Task = {
  taskId: 2,
  title: 'Review API contract',
  description: 'Check the request shape.',
  status: 'InProgress',
  dueDate: '2026-02-01',
}

describe('TaskForm', () => {
  beforeEach(() => {
    vi.mocked(apiClient.GET).mockReset()
    vi.mocked(apiClient.POST).mockReset()
    vi.mocked(apiClient.PUT).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('creates a task with the Pending default and optional fields omitted as null', async () => {
    const user = userEvent.setup()
    const createdTask: Task = {
      taskId: 9,
      title: 'New task',
      description: null,
      status: 'Pending',
      dueDate: null,
    }
    const onSaved = vi.fn()
    vi.mocked(apiClient.POST).mockResolvedValue({
      data: createdTask,
      response: new Response(),
    })

    render(<TaskForm onCancel={vi.fn()} onSaved={onSaved} />)

    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent(
      'Pending',
    )
    expect(screen.getByLabelText('Due date')).not.toBeRequired()

    await user.type(screen.getByRole('textbox', { name: /title/i }), 'New task')
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    await waitFor(() =>
      expect(apiClient.POST).toHaveBeenCalledWith('/api/tasks', {
        body: {
          title: 'New task',
          description: null,
          status: 'Pending',
          dueDate: null,
        },
      }),
    )
    expect(onSaved).toHaveBeenCalledWith(createdTask)
  })

  it('loads an existing task by id, prepopulates the fields, and updates it', async () => {
    const user = userEvent.setup()
    const updatedTask: Task = {
      ...existingTask,
      title: 'Updated contract',
      status: 'Completed',
    }
    const onSaved = vi.fn()
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: existingTask,
      response: new Response(),
    })
    vi.mocked(apiClient.PUT).mockResolvedValue({
      data: updatedTask,
      response: new Response(),
    })

    render(
      <TaskForm taskId={existingTask.taskId} onCancel={vi.fn()} onSaved={onSaved} />,
    )

    expect(await screen.findByDisplayValue('Review API contract')).toBeInTheDocument()
    expect(screen.getByLabelText('Description')).toHaveValue(
      'Check the request shape.',
    )
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent(
      'In Progress',
    )
    expect(screen.getByLabelText('Due date')).toHaveValue('2026-02-01')
    expect(apiClient.GET).toHaveBeenCalledWith('/api/tasks/{taskId}', {
      params: { path: { taskId: existingTask.taskId } },
    })

    const titleInput = screen.getByRole('textbox', { name: /title/i })
    await user.clear(titleInput)
    await user.type(titleInput, 'Updated contract')
    await user.click(screen.getByRole('combobox', { name: 'Status' }))
    await user.click(screen.getByRole('option', { name: 'Completed' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() =>
      expect(apiClient.PUT).toHaveBeenCalledWith('/api/tasks/{taskId}', {
        params: { path: { taskId: existingTask.taskId } },
        body: {
          title: 'Updated contract',
          description: 'Check the request shape.',
          status: 'Completed',
          dueDate: '2026-02-01',
        },
      }),
    )
    expect(onSaved).toHaveBeenCalledWith(updatedTask)
  })

  it.each([
    ['', 'Title is required.'],
    ['   ', 'Title is required.'],
    ['x'.repeat(151), 'Title must be 150 characters or fewer.'],
  ])('blocks invalid title %j before submitting', async (title, message) => {
    render(<TaskForm onCancel={vi.fn()} onSaved={vi.fn()} />)
    if (title) {
      fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
        target: { value: title },
      })
    }

    fireEvent.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(apiClient.POST).not.toHaveBeenCalled()
  })

  it('blocks descriptions over 500 characters before submitting', async () => {
    render(<TaskForm onCancel={vi.fn()} onSaved={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Valid title' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), {
      target: { value: 'x'.repeat(501) },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create task' }))

    expect(
      await screen.findByText('Description must be 500 characters or fewer.'),
    ).toBeInTheDocument()
    expect(apiClient.POST).not.toHaveBeenCalled()
  })

  it('maps API field errors beside inputs and keeps entered data', async () => {
    const title = 'A title from the user'
    vi.mocked(apiClient.POST).mockResolvedValue({
      error: {
        title: 'Validation failed',
        status: 400,
        errors: { title: ['Title must be 150 characters or fewer.'] },
      },
      response: new Response(null, { status: 400 }),
    })
    render(<TaskForm onCancel={vi.fn()} onSaved={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: title },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create task' }))

    expect(
      await screen.findByText('Title must be 150 characters or fewer.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue(title)
  })

  it.each([
    ['status', 'Status must be Pending, InProgress, or Completed.'],
    ['dueDate', 'Due date must be a valid calendar date in yyyy-MM-dd format.'],
  ])('shows API %s validation beside its input', async (field, message) => {
    vi.mocked(apiClient.POST).mockResolvedValue({
      error: {
        title: 'Validation failed',
        status: 400,
        errors: { [field]: [message] },
      },
      response: new Response(null, { status: 400 }),
    })
    render(<TaskForm onCancel={vi.fn()} onSaved={vi.fn()} />)
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Valid title' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    const fieldControl =
      field === 'status'
        ? screen.getByRole('combobox', { name: 'Status' })
        : screen.getByLabelText('Due date')
    expect(fieldControl).toHaveAttribute('aria-invalid', 'true')
  })
})
