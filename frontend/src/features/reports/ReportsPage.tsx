import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../../api/client'
import {
  formatTaskDate,
  type TaskDateFormat,
} from '../tasks/taskUtils'
import {
  buildTasksCsv,
  getOverdueTasks,
  groupTasksByDueDate,
  type Task,
} from './reportUtils'

type ReportMode = 'overdue' | 'dueDate'

type ReportsPageProps = {
  dateFormat?: TaskDateFormat
}

function formatStatus(status: Task['status']): string {
  return status === 'InProgress' ? 'In Progress' : status
}

export default function ReportsPage({
  dateFormat = 'MMM d, yyyy',
}: ReportsPageProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [reportMode, setReportMode] = useState<ReportMode>('overdue')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setLoadError(false)

    async function loadTasks() {
      try {
        const { data, error } = await apiClient.GET('/api/tasks')
        if (!isMounted) return
        if (error || !data) {
          setLoadError(true)
          return
        }
        setTasks(data)
      } catch {
        if (isMounted) setLoadError(true)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadTasks()
    return () => {
      isMounted = false
    }
  }, [retryToken])

  const overdueTasks = useMemo(() => getOverdueTasks(tasks), [tasks])
  const dueDateGroups = useMemo(() => groupTasksByDueDate(tasks), [tasks])
  const reportTasks =
    reportMode === 'overdue'
      ? overdueTasks
      : dueDateGroups.flatMap((group) => group.tasks)

  function exportReport() {
    setExportError(null)
    try {
      const blob = new Blob([buildTasksCsv(reportTasks)], {
        type: 'text/csv;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download =
        reportMode === 'overdue' ? 'overdue-tasks.csv' : 'tasks-by-due-date.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setExportError('Unable to export this report. Please try again.')
    }
  }

  function renderTaskTable(tableTasks: Task[]) {
    return (
      <TableContainer>
        <Table aria-label="Report tasks">
          <TableHead>
            <TableRow>
              <TableCell>TaskId</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>DueDate</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tableTasks.map((task) => (
              <TableRow key={task.taskId}>
                <TableCell>{task.taskId}</TableCell>
                <TableCell>{task.title}</TableCell>
                <TableCell>{task.description ?? ''}</TableCell>
                <TableCell>{formatStatus(task.status)}</TableCell>
                <TableCell>{task.dueDate ?? ''}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )
  }

  return (
    <Stack component="main" spacing={3}>
      <Box>
        <Typography component="h2" sx={{ fontWeight: 600 }} variant="h4">
          Reports
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Review overdue tasks or group tasks by due date.
        </Typography>
      </Box>

      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <ToggleButtonGroup
            aria-label="Report type"
            exclusive
            onChange={(_, value: ReportMode | null) => {
              if (value) setReportMode(value)
            }}
            value={reportMode}
          >
            <ToggleButton value="overdue">Overdue</ToggleButton>
            <ToggleButton value="dueDate">By due date</ToggleButton>
          </ToggleButtonGroup>
          <Button onClick={exportReport} variant="contained">
            Export CSV
          </Button>
        </Stack>

        {exportError && (
          <Alert role="alert" severity="error" sx={{ mt: 2 }}>
            {exportError}
          </Alert>
        )}

        <Box sx={{ mt: 3 }}>
          {isLoading ? (
            <Stack direction="row" role="status" spacing={1}>
              <CircularProgress aria-label="Loading report data" size={20} />
              <Typography>Loading report data...</Typography>
            </Stack>
          ) : loadError ? (
            <Alert
              action={
                <Button color="inherit" onClick={() => setRetryToken((value) => value + 1)}>
                  Retry
                </Button>
              }
              role="alert"
              severity="error"
            >
              Unable to load report data. Please try again.
            </Alert>
          ) : reportMode === 'overdue' ? (
            overdueTasks.length > 0 ? (
              renderTaskTable(overdueTasks)
            ) : (
              <Typography role="status">No overdue tasks.</Typography>
            )
          ) : tasks.length === 0 ? (
            <Typography role="status">No tasks to report.</Typography>
          ) : (
            <Stack spacing={2}>
              {dueDateGroups.map((group) => {
                const title = group.dueDate
                  ? `Due date group ${formatTaskDate(group.dueDate, dateFormat)}`
                  : 'No due date'
                return (
                  <Paper
                    aria-label={title}
                    component="section"
                    key={group.dueDate ?? 'no-due-date'}
                    variant="outlined"
                    sx={{ p: 2 }}
                  >
                    <Typography component="h2" sx={{ mb: 2 }} variant="h6">
                      {group.dueDate
                        ? formatTaskDate(group.dueDate, dateFormat)
                        : 'No due date'}
                    </Typography>
                    {renderTaskTable(group.tasks)}
                  </Paper>
                )
              })}
            </Stack>
          )}
        </Box>
      </Paper>
    </Stack>
  )
}
