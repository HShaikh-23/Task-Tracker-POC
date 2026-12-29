import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { apiClient } from '../../api/client'
import type { components } from '../../api/generated/openapi'

type SelectedTask = Pick<components['schemas']['Task'], 'taskId' | 'title'>

type DeleteTaskDialogProps = {
  task: SelectedTask | null
  onCancel: () => void
  onDeleted: (taskId: number) => void
  onNotFound: () => void
}

export default function DeleteTaskDialog({
  task,
  onCancel,
  onDeleted,
  onNotFound,
}: DeleteTaskDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function handleCancel() {
    setErrorMessage(null)
    onCancel()
  }

  async function handleDelete() {
    if (!task || isDeleting) {
      return
    }

    setIsDeleting(true)
    setErrorMessage(null)

    try {
      const { error } = await apiClient.DELETE('/api/tasks/{taskId}', {
        params: { path: { taskId: task.taskId } },
      })

      if (error) {
        if (error.status === 404) {
          onNotFound()
        } else {
          setErrorMessage('Unable to delete this task. Please try again.')
        }
        return
      }
    } catch {
      setErrorMessage('Unable to delete this task. Please try again.')
      return
    } finally {
      setIsDeleting(false)
    }

    onDeleted(task.taskId)
  }

  return (
    <Dialog
      aria-labelledby="delete-task-dialog-title"
      onClose={handleCancel}
      open={task !== null}
    >
      <DialogTitle id="delete-task-dialog-title">Delete task?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete this task?
        </DialogContentText>
        {task && (
          <Typography component="p" sx={{ fontWeight: 600, mt: 1 }}>
            {task.title}
          </Typography>
        )}
        {errorMessage && (
          <Alert role="alert" severity="error" sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button disabled={isDeleting} onClick={handleCancel}>
          Cancel
        </Button>
        <Button
          color="error"
          disabled={task === null || isDeleting}
          onClick={() => void handleDelete()}
          variant="contained"
        >
          {isDeleting ? 'Deleting...' : 'Confirm Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
