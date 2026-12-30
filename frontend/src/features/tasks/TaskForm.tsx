import AddTaskRounded from '@mui/icons-material/AddTaskRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import SaveRounded from '@mui/icons-material/SaveRounded'
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { apiClient } from '../../api/client'
import type { components } from '../../api/generated/openapi'

type Task = components['schemas']['Task']
type TaskStatus = components['schemas']['TaskStatus']
type FormValues = {
  title: string
  description: string
  status: TaskStatus
  dueDate: string
}
type FormFieldErrors = Partial<Record<keyof FormValues, string>>

type TaskFormProps = {
  taskId?: number
  onCancel: () => void
  onSaved: (task: Task) => void
}

const statusOptions: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: 'Pending', label: 'Pending' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
]

const emptyValues: FormValues = {
  title: '',
  description: '',
  status: 'Pending',
  dueDate: '',
}

function isTaskStatus(value: string): value is TaskStatus {
  return statusOptions.some((option) => option.value === value)
}

function validate(values: FormValues): FormFieldErrors {
  const errors: FormFieldErrors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Title is required.'
  } else if (title.length > 150) {
    errors.title = 'Title must be 150 characters or fewer.'
  }

  if (values.description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.'
  }

  return errors
}

function getFieldErrors(
  problem: components['schemas']['ProblemDetails'] | undefined,
): FormFieldErrors {
  const fieldErrors: FormFieldErrors = {}
  for (const [name, messages] of Object.entries(problem?.errors ?? {})) {
    const field = name.replace(/^\$\.?/, '').split('.').at(-1)?.toLowerCase()
    const message = messages?.[0]
    if (!message) {
      continue
    }

    if (field === 'title') fieldErrors.title = message
    if (field === 'description') fieldErrors.description = message
    if (field === 'status') fieldErrors.status = message
    if (field === 'duedate') fieldErrors.dueDate = message
  }
  return fieldErrors
}

export default function TaskForm({
  taskId,
  onCancel,
  onSaved,
}: TaskFormProps) {
  const [values, setValues] = useState<FormValues>(emptyValues)
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({})
  const [isLoading, setIsLoading] = useState(taskId !== undefined)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (taskId === undefined) {
      setValues(emptyValues)
      setIsLoading(false)
      return
    }

    const currentTaskId = taskId
    let isMounted = true
    setIsLoading(true)
    setFormError(null)

    async function loadTask() {
      try {
        const { data, error } = await apiClient.GET('/api/tasks/{taskId}', {
          params: { path: { taskId: currentTaskId } },
        })

        if (!isMounted) {
          return
        }

        if (error || !data) {
          setFormError('Unable to load this task. Please try again.')
          return
        }

        setValues({
          title: data.title,
          description: data.description ?? '',
          status: data.status,
          dueDate: data.dueDate ?? '',
        })
      } catch {
        if (isMounted) {
          setFormError('Unable to load this task. Please try again.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadTask()

    return () => {
      isMounted = false
    }
  }, [taskId])

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const errors = validate(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setIsSaving(true)
    const body = {
      title: values.title.trim(),
      description: values.description || null,
      status: values.status,
      dueDate: values.dueDate || null,
    }

    try {
      const result =
        taskId === undefined
          ? await apiClient.POST('/api/tasks', { body })
          : await apiClient.PUT('/api/tasks/{taskId}', {
              params: { path: { taskId } },
              body,
            })

      if (result.error) {
        const apiFieldErrors = getFieldErrors(result.error)
        setFieldErrors(apiFieldErrors)
        setFormError(
          Object.keys(apiFieldErrors).length > 0
            ? 'Please correct the highlighted fields.'
            : 'Unable to save this task. Please try again.',
        )
        return
      }

      if (!result.data) {
        setFormError('Unable to save this task. Please try again.')
        return
      }

      onSaved(result.data)
    } catch {
      setFormError('Unable to save this task. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const isEditing = taskId !== undefined

  return (
    <Paper
      component="section"
      variant="outlined"
      sx={{ p: { xs: 2, sm: 3 } }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        sx={{ alignItems: 'center', mb: 2.5 }}
      >
        <Box
          sx={{
            alignItems: 'center',
            bgcolor: '#edf5ff',
            borderRadius: 2,
            color: 'primary.main',
            display: 'flex',
            height: 38,
            justifyContent: 'center',
            width: 38,
          }}
        >
          <AddTaskRounded fontSize="small" />
        </Box>
        <Box>
          <Typography component="h2" variant="h5">
            {isEditing ? 'Edit task' : 'Add task'}
          </Typography>
          <Typography color="text.secondary" variant="caption">
            {isEditing ? 'Update the task details.' : 'Enter the task details below.'}
          </Typography>
        </Box>
      </Stack>

      {isLoading ? (
        <Typography role="status">Loading task...</Typography>
      ) : (
        <Stack
          component="form"
          noValidate
          onSubmit={handleSubmit}
          spacing={2}
        >
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField
            error={Boolean(fieldErrors.title)}
            helperText={fieldErrors.title}
            label="Title"
            onChange={(event) => updateField('title', event.target.value)}
            required
            size="small"
            value={values.title}
          />
          <TextField
            error={Boolean(fieldErrors.description)}
            helperText={fieldErrors.description}
            label="Description"
            multiline
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            rows={3}
            size="small"
            value={values.description}
          />
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1fr)' },
            }}
          >
            <TextField
              error={Boolean(fieldErrors.status)}
              helperText={fieldErrors.status}
              label="Status"
              onChange={(event) => {
                if (isTaskStatus(event.target.value)) {
                  updateField('status', event.target.value)
                }
              }}
              select
              size="small"
              value={values.status}
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              error={Boolean(fieldErrors.dueDate)}
              helperText={fieldErrors.dueDate}
              label="Due date"
              onChange={(event) => updateField('dueDate', event.target.value)}
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
              type="date"
              value={values.dueDate}
            />
          </Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{ justifyContent: 'flex-end' }}
          >
            <Button
              disabled={isSaving}
              onClick={onCancel}
              startIcon={<CloseRounded />}
              type="button"
              variant="outlined"
            >
              Cancel
            </Button>
            <Button
              disabled={isSaving}
              startIcon={<SaveRounded />}
              type="submit"
              variant="contained"
            >
              {isSaving
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Create task'}
            </Button>
          </Stack>
        </Stack>
      )}
    </Paper>
  )
}
