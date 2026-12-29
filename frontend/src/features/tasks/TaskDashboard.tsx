import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../../api/client'
import {
  filterAndSortTasks,
  formatTaskDate,
  isOverdue,
  type SortDirection,
  type Task,
  type TaskDateFormat,
  type TaskSortKey,
} from './taskUtils'

type TaskListProps = {
  summaryMode?: 'dashboard' | 'management'
  refreshToken?: number
  searchQuery?: string
  onSearchQueryChange?: (query: string) => void
  dateFormat?: TaskDateFormat
  onAdd: () => void
  onEdit: (taskId: number) => void
  onDelete: (taskId: number, title: string) => void
}

function formatStatus(status: string): string {
  return status === 'InProgress' ? 'In Progress' : status
}

export default function TaskList({
  summaryMode = 'dashboard',
  refreshToken = 0,
  searchQuery: externalSearchQuery,
  onSearchQueryChange,
  dateFormat = 'MMM d, yyyy',
  onAdd,
  onEdit,
  onDelete,
}: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [localSearchQuery, setLocalSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<TaskSortKey>()
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [retryToken, setRetryToken] = useState(0)
  const searchQuery = externalSearchQuery ?? localSearchQuery

  const visibleTasks = useMemo(
    () => filterAndSortTasks(tasks, searchQuery, sortKey, sortDirection),
    [tasks, searchQuery, sortKey, sortDirection],
  )

  function updateSearchQuery(query: string) {
    if (onSearchQueryChange) {
      onSearchQueryChange(query)
    } else {
      setLocalSearchQuery(query)
    }
  }

  function toggleSort(nextSortKey: TaskSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(nextSortKey)
      setSortDirection('asc')
    }
  }

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setLoadError(false)

    async function loadTasks() {
      try {
        const { data, error } = await apiClient.GET('/api/tasks')

        if (!isMounted) {
          return
        }

        if (error || !data) {
          setLoadError(true)
          return
        }

        setTasks(data)
      } catch {
        if (isMounted) {
          setLoadError(true)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadTasks()

    return () => {
      isMounted = false
    }
  }, [refreshToken, retryToken])

  const summary = summaryMode === 'management'
    ? [
        { label: 'Total tasks', value: tasks.length },
        {
          label: 'Completed',
          value: tasks.filter((task) => task.status === 'Completed').length,
        },
        {
          label: 'In Progress',
          value: tasks.filter((task) => task.status === 'InProgress').length,
        },
        {
          label: 'Pending',
          value: tasks.filter((task) => task.status === 'Pending').length,
        },
      ]
    : [
        { label: 'Total tasks', value: tasks.length },
        {
          label: 'In Progress',
          value: tasks.filter((task) => task.status === 'InProgress').length,
        },
        {
          label: 'Completed',
          value: tasks.filter((task) => task.status === 'Completed').length,
        },
        { label: 'Overdue', value: tasks.filter((task) => isOverdue(task)).length },
      ]

  return (
    <Stack spacing={3}>
      <Box
        aria-label="Task summary"
        role="group"
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
        }}
      >
        {summary.map(({ label, value }) => (
          <Card
            aria-label={label}
            component="section"
            key={label}
            variant="outlined"
          >
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {label}
              </Typography>
              <Typography component="p" sx={{ fontWeight: 700, mt: 1 }} variant="h4">
                {value}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Typography component="h2" variant="h5">
            Tasks
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            {externalSearchQuery === undefined && (
              <TextField
                label="Search tasks"
                onChange={(event) => updateSearchQuery(event.target.value)}
                size="small"
                value={searchQuery}
              />
            )}
            <Button onClick={onAdd} variant="contained">
              Add task
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ mt: 3 }}>
          {isLoading ? (
            <Stack
              direction="row"
              role="status"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <CircularProgress aria-label="Loading tasks" size={20} />
              <Typography>Loading tasks...</Typography>
            </Stack>
          ) : loadError ? (
            <Alert
              action={
                <Button color="inherit" onClick={() => setRetryToken((value) => value + 1)}>
                  Retry
                </Button>
              }
              severity="error"
              role="alert"
            >
              Unable to load tasks. Please try again.
            </Alert>
          ) : tasks.length === 0 ? (
            <Typography role="status">
              No tasks yet. Add a task to get started.
            </Typography>
          ) : visibleTasks.length === 0 ? (
            <Stack spacing={1}>
              <Typography role="status">No tasks match your search.</Typography>
              <Button onClick={() => updateSearchQuery('')} sx={{ alignSelf: 'start' }}>
                Clear search
              </Button>
            </Stack>
          ) : (
            <TableContainer>
              <Table aria-label="Tasks">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortKey === 'title'}
                        direction={sortKey === 'title' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('title')}
                      >
                        Title
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortKey === 'status'}
                        direction={sortKey === 'status' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('status')}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortKey === 'dueDate'}
                        direction={sortKey === 'dueDate' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('dueDate')}
                      >
                        Due date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleTasks.map((task) => (
                    <TableRow key={task.taskId}>
                      <TableCell component="th" scope="row">
                        {task.title}
                      </TableCell>
                      <TableCell>{task.description ?? 'No description'}</TableCell>
                      <TableCell>
                        <Chip label={formatStatus(task.status)} size="small" />
                      </TableCell>
                      <TableCell>{formatTaskDate(task.dueDate, dateFormat)}</TableCell>
                      <TableCell align="right">
                        <Button
                          aria-label={`Edit ${task.title}`}
                          onClick={() => onEdit(task.taskId)}
                          size="small"
                        >
                          Edit
                        </Button>
                        <Button
                          aria-label={`Delete ${task.title}`}
                          color="error"
                          onClick={() => onDelete(task.taskId, task.title)}
                          size="small"
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Paper>
    </Stack>
  )
}
