import { Alert, Box, Typography } from '@mui/material'
import { useState } from 'react'
import DeleteTaskDialog from '../features/tasks/DeleteTaskDialog'
import TaskList from '../features/tasks/TaskDashboard'
import TaskForm from '../features/tasks/TaskForm'
import type { components } from '../api/generated/openapi'
import type { TaskDateFormat } from '../features/tasks/taskUtils'

type SelectedTask = Pick<components['schemas']['Task'], 'taskId' | 'title'>

type TasksPageProps = {
  pageTitle?: 'Dashboard' | 'Tasks'
  initialFormOpen?: boolean
  searchQuery?: string
  onSearchQueryChange?: (query: string) => void
  dateFormat?: TaskDateFormat
}

export default function TasksPage({
  pageTitle = 'Dashboard',
  initialFormOpen = false,
  searchQuery,
  onSearchQueryChange,
  dateFormat,
}: TasksPageProps) {
  const [refreshToken, setRefreshToken] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(initialFormOpen)
  const [formTaskId, setFormTaskId] = useState<number>()
  const [taskToDelete, setTaskToDelete] = useState<SelectedTask | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)

  function handleAdd() {
    setPageError(null)
    setFormTaskId(undefined)
    setIsFormOpen(true)
  }

  function handleEdit(taskId: number) {
    setPageError(null)
    setFormTaskId(taskId)
    setIsFormOpen(true)
  }

  function handleSaved() {
    setIsFormOpen(false)
    setFormTaskId(undefined)
    setRefreshToken((current) => current + 1)
  }

  function handleDelete(taskId: number, title: string) {
    setPageError(null)
    setTaskToDelete({ taskId, title })
  }

  function handleDeleted() {
    setTaskToDelete(null)
    setRefreshToken((current) => current + 1)
  }

  function handleDeleteNotFound() {
    setTaskToDelete(null)
    setPageError('This task could not be found. The task list may have changed.')
  }

  return (
    <Box component="main" sx={{ py: 1 }}>
      <Box component="header" sx={{ mb: 2.5 }}>
        <Typography component="h2" variant="h4">
          {pageTitle === 'Dashboard' ? 'Task Dashboard' : 'Task Tracker'}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.65 }} variant="body2">
          {pageTitle === 'Dashboard'
            ? 'Your work at a glance.'
            : 'Manage your tasks and keep everything moving.'}
        </Typography>
      </Box>

      {pageError && (
        <Alert
          onClose={() => setPageError(null)}
          role="alert"
          severity="error"
          sx={{ mb: 3 }}
        >
          {pageError}
        </Alert>
      )}

      <Box
        sx={{
          alignItems: 'start',
          display: 'grid',
          gap: 3,
          gridTemplateColumns: {
            xs: '1fr',
            lg: isFormOpen ? 'minmax(0, 2fr) minmax(320px, 1fr)' : '1fr',
          },
        }}
      >
        <TaskList
          summaryMode={pageTitle === 'Tasks' ? 'management' : 'dashboard'}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onEdit={handleEdit}
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          dateFormat={dateFormat}
          refreshToken={refreshToken}
        />
        {isFormOpen && (
          <TaskForm
            key={formTaskId ?? 'new'}
            onCancel={() => {
              setIsFormOpen(false)
              setFormTaskId(undefined)
            }}
            onSaved={handleSaved}
            taskId={formTaskId}
          />
        )}
      </Box>

      <DeleteTaskDialog
        onCancel={() => setTaskToDelete(null)}
        onDeleted={handleDeleted}
        onNotFound={handleDeleteNotFound}
        task={taskToDelete}
      />
    </Box>
  )
}
