import {
  Avatar,
  AppBar,
  Badge,
  Box,
  Container,
  CssBaseline,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
  useMediaQuery,
} from '@mui/material'
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined'
import DashboardOutlined from '@mui/icons-material/DashboardOutlined'
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded'
import NotificationsNoneRounded from '@mui/icons-material/NotificationsNoneRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import SettingsOutlined from '@mui/icons-material/SettingsOutlined'
import TaskAltRounded from '@mui/icons-material/TaskAltRounded'
import { useEffect, useMemo, useState } from 'react'
import ReportsPage from './features/reports/ReportsPage'
import SettingsPage from './features/settings/SettingsPage'
import {
  DEFAULT_PREFERENCES,
  PREFERENCE_STORAGE_KEY,
  parsePreferences,
  type Preferences,
} from './features/settings/preferences'
import TasksPage from './pages/TasksPage'

type Page = 'Dashboard' | 'Tasks' | 'Reports' | 'Settings'

const navigationItems = [
  { page: 'Dashboard' as const, icon: <DashboardOutlined fontSize="small" /> },
  { page: 'Tasks' as const, icon: <TaskAltRounded fontSize="small" /> },
  { page: 'Reports' as const, icon: <AssessmentOutlined fontSize="small" /> },
  { page: 'Settings' as const, icon: <SettingsOutlined fontSize="small" /> },
]

function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const [searchQuery, setSearchQuery] = useState('')
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES)
  const [preferenceLoadError, setPreferenceLoadError] = useState<string>()
  const [preferenceSaveError, setPreferenceSaveError] = useState<string>()
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)')
  const colorMode =
    preferences.theme === 'System'
      ? prefersDarkMode
        ? 'dark'
        : 'light'
      : preferences.theme === 'Dark'
        ? 'dark'
        : 'light'
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: colorMode,
          ...(colorMode === 'light'
            ? {
                primary: { main: '#2468e8' },
                background: { default: '#f4f7fb', paper: '#ffffff' },
                text: { primary: '#17243a', secondary: '#68778d' },
                divider: '#e5eaf2',
              }
            : {}),
        },
        shape: { borderRadius: 12 },
        typography: {
          fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
          h4: { fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.035em' },
          h5: { fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.02em' },
          h6: { fontSize: '1rem', fontWeight: 650 },
          button: { fontWeight: 600, textTransform: 'none' },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: { borderRadius: 9, boxShadow: 'none', minHeight: 36 },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: { borderRadius: 12, boxShadow: '0 3px 12px rgba(28, 48, 82, 0.035)' },
            },
          },
          MuiPaper: {
            styleOverrides: {
              outlined: { borderColor: '#e5eaf2', boxShadow: '0 3px 14px rgba(28, 48, 82, 0.035)' },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              head: {
                backgroundColor: colorMode === 'light' ? '#f7f9fc' : undefined,
                color: colorMode === 'light' ? '#58677d' : undefined,
                fontSize: '0.75rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              },
            },
          },
        },
      }),
    [colorMode],
  )

  useEffect(() => {
    try {
      setPreferences(
        parsePreferences(window.localStorage.getItem(PREFERENCE_STORAGE_KEY)),
      )
    } catch {
      setPreferences(DEFAULT_PREFERENCES)
      setPreferenceLoadError(
        'Saved settings could not be loaded. Default preferences are active.',
      )
    }
  }, [])

  function savePreferences(nextPreferences: Preferences) {
    try {
      window.localStorage.setItem(
        PREFERENCE_STORAGE_KEY,
        JSON.stringify(nextPreferences),
      )
      setPreferences(nextPreferences)
      setPreferenceSaveError(undefined)
      setPreferenceLoadError(undefined)
    } catch {
      setPreferenceSaveError(
        'Settings could not be saved. Your previous choices remain active.',
      )
    }
  }

  function selectPage(page: Page) {
    setActivePage(page)
    if (page !== 'Dashboard' && page !== 'Tasks') {
      setSearchQuery('')
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        data-color-mode={colorMode}
        data-testid="app-shell"
        sx={{
          bgcolor: 'background.default',
          color: 'text.primary',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '232px minmax(0, 1fr)' },
          minHeight: '100vh',
        }}
      >
        <Box
          component="nav"
          aria-label="Primary navigation"
          sx={{
            background:
              colorMode === 'light'
                ? 'linear-gradient(180deg, #10274d 0%, #12396f 72%, #1769c2 100%)'
                : 'linear-gradient(180deg, #09172d 0%, #102a50 72%, #174e91 100%)',
            color: '#f4f7ff',
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            gap: { xs: 1, md: 2.25 },
            p: { xs: 1, md: 2 },
            position: { md: 'sticky' },
            top: 0,
            height: { md: '100vh' },
            overflow: { xs: 'visible', md: 'hidden' },
            zIndex: (muiTheme) => muiTheme.zIndex.appBar,
          }}
        >
          <Box
            sx={{
              alignItems: 'center',
              display: { xs: 'none', md: 'flex' },
              gap: 1.25,
              minHeight: 48,
              px: 0.75,
            }}
          >
            <Box
              sx={{
                alignItems: 'center',
                bgcolor: '#236fe8',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: 2,
                color: '#fff',
                display: 'flex',
                height: 34,
                justifyContent: 'center',
                width: 34,
              }}
            >
              <TaskAltRounded fontSize="small" />
            </Box>
            <Typography sx={{ fontWeight: 700, letterSpacing: '-0.02em' }} variant="h6">
              Task Tracker
            </Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.14)', display: { xs: 'none', md: 'block' } }} />
          <List
            component="div"
            disablePadding
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              gap: 0.75,
              minWidth: { xs: 'max-content', md: 'auto' },
              width: '100%',
            }}
          >
            {navigationItems.map(({ page, icon }) => (
              <ListItemButton
                aria-current={activePage === page ? 'page' : undefined}
                key={page}
                onClick={() => selectPage(page)}
                selected={activePage === page}
                sx={{
                  borderRadius: 2,
                  color: 'rgba(240,246,255,0.76)',
                  gap: 1.25,
                  minHeight: 42,
                  px: 1.25,
                  '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 22 },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.09)', color: '#fff' },
                  '&.Mui-selected': {
                    bgcolor: 'rgba(48,126,255,0.28)',
                    color: '#fff',
                    boxShadow: 'inset 3px 0 0 #4b9bff',
                  },
                  '&.Mui-selected:hover': { bgcolor: 'rgba(48,126,255,0.36)' },
                }}
              >
                <Box sx={{ alignItems: 'center', display: 'flex' }}>{icon}</Box>
                <ListItemText primary={page} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 1 }} />
          <Typography
            sx={{
              color: 'rgba(240,246,255,0.46)',
              display: { xs: 'none', md: 'block' },
              fontSize: '0.68rem',
              letterSpacing: '0.08em',
              px: 1,
              textTransform: 'uppercase',
            }}
          >
            Personal workspace
          </Typography>
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <AppBar
            color="inherit"
            elevation={0}
            position="sticky"
            sx={{
              bgcolor: 'background.paper',
              borderBottom: 1,
              borderColor: 'divider',
              zIndex: (muiTheme) => muiTheme.zIndex.appBar - 1,
            }}
          >
            <Toolbar sx={{ gap: 2, justifyContent: 'space-between', minHeight: 68 }}>
              <Typography
                component="h1"
                sx={{
                  clip: 'rect(0 0 0 0)',
                  height: 1,
                  left: 0,
                  overflow: 'hidden',
                  position: 'absolute',
                  top: 0,
                  whiteSpace: 'nowrap',
                  width: 1,
                }}
              >
                {activePage}
              </Typography>
              <Box sx={{ maxWidth: 340, width: '100%' }}>
                <TextField
                  aria-label="Search tasks"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tasks..."
                  size="small"
                  slotProps={{
                    htmlInput: { 'aria-label': 'Search tasks' },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRounded fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    display: activePage === 'Dashboard' || activePage === 'Tasks' ? 'block' : 'none',
                    '& .MuiOutlinedInput-root': {
                      bgcolor: colorMode === 'light' ? '#f7f9fc' : 'background.default',
                      borderRadius: 2,
                      fontSize: '0.82rem',
                    },
                  }}
                  value={searchQuery}
                />
              </Box>
              <Box sx={{ alignItems: 'center', display: 'flex', gap: { xs: 0.5, sm: 1.25 } }}>
                <IconButton aria-label="Notifications" size="small">
                  <Badge color="error" variant="dot">
                    <NotificationsNoneRounded fontSize="small" />
                  </Badge>
                </IconButton>
                <Avatar
                  sx={{
                    bgcolor: '#183b69',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    height: 30,
                    width: 30,
                  }}
                >
                  AT
                </Avatar>
                <Typography
                  sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600 }}
                  variant="body2"
                >
                  Alex Taylor
                </Typography>
                <ExpandMoreRounded
                  sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' }, fontSize: 18 }}
                />
              </Box>
            </Toolbar>
          </AppBar>

          <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
            {(activePage === 'Dashboard' || activePage === 'Tasks') && (
              <TasksPage
                dateFormat={preferences.dateFormat}
                initialFormOpen={activePage === 'Tasks'}
                key={activePage}
                onSearchQueryChange={setSearchQuery}
                pageTitle={activePage}
                searchQuery={searchQuery}
              />
            )}
            {activePage === 'Reports' && (
              <ReportsPage dateFormat={preferences.dateFormat} />
            )}
            {activePage === 'Settings' && (
              <SettingsPage
                loadError={preferenceLoadError}
                onPreferencesChange={savePreferences}
                preferences={preferences}
                saveError={preferenceSaveError}
              />
            )}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App
