import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../api/client'
import DeleteTaskDialog from './DeleteTaskDialog'

vi.mock('../../api/client', () => ({
  apiClient: { DELETE: vi.fn() },
}))

const task = {
  taskId: 7,
  title: 'Review API contract',
}

describe('DeleteTaskDialog', () => {
  beforeEach(() => {
    vi.mocked(apiClient.DELETE).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows the selected task and lets the user cancel without deleting', () => {
    const onCancel = vi.fn()
    const onDeleted = vi.fn()

    render(
      <DeleteTaskDialog
        onCancel={onCancel}
        onDeleted={onDeleted}
        onNotFound={vi.fn()}
        task={task}
      />,
    )

    expect(screen.getByRole('dialog')).toHaveTextContent('Review API contract')
    expect(
      screen.getByRole('button', { name: 'Confirm Delete' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalledOnce()
    expect(onDeleted).not.toHaveBeenCalled()
    expect(apiClient.DELETE).not.toHaveBeenCalled()
  })

  it('deletes the selected task and notifies the parent to refresh the list', async () => {
    const onDeleted = vi.fn()
    vi.mocked(apiClient.DELETE).mockResolvedValue({
      data: undefined,
      response: new Response(null, { status: 204 }),
    })

    render(
      <DeleteTaskDialog
        onCancel={vi.fn()}
        onDeleted={onDeleted}
        onNotFound={vi.fn()}
        task={task}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delete' }))

    await waitFor(() => {
      expect(apiClient.DELETE).toHaveBeenCalledWith('/api/tasks/{taskId}', {
        params: { path: { taskId: task.taskId } },
      })
    })
    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith(task.taskId))
  })

  it('shows not-found feedback and does not refresh after a 404 response', async () => {
    const onDeleted = vi.fn()
    const onNotFound = vi.fn()
    vi.mocked(apiClient.DELETE).mockResolvedValue({
      error: { title: 'Task not found', status: 404 },
      response: new Response(null, { status: 404 }),
    })

    render(
      <DeleteTaskDialog
        onCancel={vi.fn()}
        onDeleted={onDeleted}
        onNotFound={onNotFound}
        task={task}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delete' }))

    await waitFor(() => expect(onNotFound).toHaveBeenCalledOnce())
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
