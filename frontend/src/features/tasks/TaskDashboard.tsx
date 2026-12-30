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
  IconButton,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import AssignmentTurnedInRounded from '@mui/icons-material/AssignmentTurnedInRounded'
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EventOutlined from '@mui/icons-material/EventOutlined'
import PendingActionsRounded from '@mui/icons-material/PendingActionsRounded'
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
        {
          label: 'Total tasks',
          value: tasks.length,
          icon: <AssignmentTurnedInRounded />,
          tone: { foreground: '#2873df', background: '#edf5ff', darkForeground: '#91c3ff', darkBackground: '#172d48' },
        },
        {
          label: 'Completed',
          value: tasks.filter((task) => task.status === 'Completed').length,
          icon: <CheckCircleRounded />,
          tone: { foreground: '#279b64', background: '#edf9f2', darkForeground: '#80dcb0', darkBackground: '#17382c' },
        },
        {
          label: 'In Progress',
          value: tasks.filter((task) => task.status === 'InProgress').length,
          icon: <PendingActionsRounded />,
          tone: { foreground: '#2873df', background: '#eef5ff', darkForeground: '#91c3ff', darkBackground: '#172d48' },
        },
        {
          label: 'Pending',
          value: tasks.filter((task) => task.status === 'Pending').length,
          icon: <CalendarMonthRounded />,
          tone: { foreground: '#d28a16', background: '#fff7e8', darkForeground: '#f4c778', darkBackground: '#3c2d16' },
        },
      ]
    : [
        {
          label: 'Total tasks',
          value: tasks.length,
          icon: <AssignmentTurnedInRounded />,
          tone: { foreground: '#2873df', background: '#edf5ff', darkForeground: '#91c3ff', darkBackground: '#172d48' },
        },
        {
          label: 'In Progress',
          value: tasks.filter((task) => task.status === 'InProgress').length,
          icon: <PendingActionsRounded />,
          tone: { foreground: '#279b64', background: '#edf9f2', darkForeground: '#80dcb0', darkBackground: '#17382c' },
        },
        {
          label: 'Completed',
          value: tasks.filter((task) => task.status === 'Completed').length,
          icon: <CheckCircleRounded />,
          tone: { foreground: '#8255d6', background: '#f3efff', darkForeground: '#c4afff', darkBackground: '#302348' },
        },
        {
          label: 'Overdue',
          value: tasks.filter((task) => isOverdue(task)).length,
          icon: <CalendarMonthRounded />,
          tone: { foreground: '#d94d4d', background: '#fff0f0', darkForeground: '#ffa7a7', darkBackground: '#432426' },
        },
      ]

  return (
    <Stack
      spacing={3}
      sx={{ display: summaryMode === 'management' ? 'contents' : 'flex' }}
    >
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
          gridColumn: summaryMode === 'management' ? '1 / -1' : undefined,
        }}
      >
        {summary.map(({ label, value, icon, tone }) => (
          <Card
            aria-label={label}
            component="section"
            key={label}
            sx={{
              bgcolor: (theme) => theme.palette.mode === 'dark' ? tone.darkBackground : tone.background,
              borderColor: (theme) => `${theme.palette.mode === 'dark' ? tone.darkForeground : tone.foreground}24`,
            }}
            variant="outlined"
          >
            <CardContent
              sx={{
                alignItems: 'center',
                display: 'flex',
                justifyContent: 'space-between',
                minHeight: 74,
                py: '12px !important',
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: (theme) => theme.palette.mode === 'dark' ? '#d0dbe8' : theme.palette.text.secondary,
                    fontSize: '0.75rem',
                  }}
                  variant="body2"
                >
                  {label}
                </Typography>
                <Typography
                  component="p"
                  sx={{ color: 'text.primary', fontWeight: 750, lineHeight: 1.15, mt: 0.4 }}
                  variant="h5"
                >
                  {value}
                </Typography>
              </Box>
              <Box
                sx={{
                  alignItems: 'center',
                  bgcolor: (theme) => `${theme.palette.mode === 'dark' ? tone.darkForeground : tone.foreground}16`,
                  borderRadius: 2,
                  color: (theme) => theme.palette.mode === 'dark' ? tone.darkForeground : tone.foreground,
                  display: 'flex',
                  height: 38,
                  justifyContent: 'center',
                  width: 38,
                }}
              >
                {icon}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Paper
        component="section"
        variant="outlined"
        sx={{ minWidth: 0, p: { xs: 1.5, sm: 2.25 } }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Typography component="h2" variant="h6">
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
            <Button
              onClick={onAdd}
              startIcon={<AddRounded />}
              variant="contained"
            >
              Add Task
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
              <Table aria-label="Tasks" size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ py: 1.25 }}>
                      <TableSortLabel
                        active={sortKey === 'title'}
                        direction={sortKey === 'title' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('title')}
                      >
                        Title
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>Description</TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TableSortLabel
                        active={sortKey === 'status'}
                        direction={sortKey === 'status' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('status')}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ py: 1.25 }}>
                      <TableSortLabel
                        active={sortKey === 'dueDate'}
                        direction={sortKey === 'dueDate' ? sortDirection : 'asc'}
                        onClick={() => toggleSort('dueDate')}
                      >
                        Due date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 1.25 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleTasks.map((task) => (
                    <TableRow hover key={task.taskId}>
                      <TableCell component="th" scope="row">
                        <Typography sx={{ fontSize: '0.78rem', fontWeight: 650 }} variant="body2">
                          {task.title}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '0.76rem' }}>
                        {task.description ?? 'No description'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          color={
                            task.status === 'Completed'
                              ? 'success'
                              : task.status === 'InProgress'
                                ? 'info'
                                : 'warning'
                          }
                          label={formatStatus(task.status)}
                          size="small"
                          sx={{ fontSize: '0.67rem', fontWeight: 650, height: 23 }}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: 'center' }}
                        >
                          <EventOutlined sx={{ color: 'text.secondary', fontSize: 15 }} />
                          {formatTaskDate(task.dueDate, dateFormat)}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <IconButton
                          aria-label={`Edit ${task.title}`}
                          onClick={() => onEdit(task.taskId)}
                          size="small"
                          sx={{ color: 'primary.main', mr: 0.25 }}
                        >
                          <EditOutlined fontSize="small" />
                        </IconButton>
                        <IconButton
                          aria-label={`Delete ${task.title}`}
                          onClick={() => onDelete(task.taskId, task.title)}
                          size="small"
                          sx={{ color: 'error.main' }}
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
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
