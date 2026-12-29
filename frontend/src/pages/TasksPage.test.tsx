import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../api/client'
import type { components } from '../api/generated/openapi'
import TasksPage from './TasksPage'

vi.mock('../api/client', () => ({
  apiClient: {
    DELETE: vi.fn(),
    GET: vi.fn(),
    POST: vi.fn(),
    PUT: vi.fn(),
  },
}))

type Task = components['schemas']['Task']

const task: Task = {
  taskId: 7,
  title: 'Review API contract',
  description: 'Check the task routes.',
  status: 'InProgress',
  dueDate: null,
}

describe('TasksPage', () => {
  beforeEach(() => {
    vi.mocked(apiClient.DELETE).mockReset()
    vi.mocked(apiClient.GET).mockReset()
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [task],
      response: new Response(),
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('closes the delete dialog and shows feedback when the task was already removed', async () => {
    vi.mocked(apiClient.DELETE).mockResolvedValue({
      error: { title: 'Task not found', status: 404 },
      response: new Response(null, { status: 404 }),
    })

    render(<TasksPage />)

    await screen.findByText('Review API contract')
    fireEvent.click(screen.getByRole('button', { name: 'Delete Review API contract' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delete' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /task could not be found/i,
    )
  })
})
