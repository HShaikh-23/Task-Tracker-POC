import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Divider,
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

const navigationItems: Page[] = ['Dashboard', 'Tasks', 'Reports', 'Settings']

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
    () => createTheme({ palette: { mode: colorMode } }),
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
          gridTemplateColumns: { xs: '1fr', md: '248px minmax(0, 1fr)' },
          minHeight: '100vh',
        }}
      >
        <Box
          component="nav"
          aria-label="Primary navigation"
          sx={{
            bgcolor: 'background.paper',
            borderBottom: { xs: 1, md: 0 },
            borderColor: 'divider',
            borderRight: { md: 1 },
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            gap: 2,
            p: 2,
            position: { md: 'sticky' },
            top: 0,
            height: { md: '100vh' },
            overflowX: { xs: 'auto', md: 'visible' },
          }}
        >
          <Typography
            component="p"
            sx={{ display: { xs: 'none', md: 'block' }, fontWeight: 700, px: 1 }}
            variant="h6"
          >
            Task Tracker
          </Typography>
          <Divider sx={{ display: { xs: 'none', md: 'block' } }} />
          <List
            component="div"
            disablePadding
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              gap: 0.5,
              minWidth: { xs: 'max-content', md: 'auto' },
              width: '100%',
            }}
          >
            {navigationItems.map((page) => (
              <ListItemButton
                aria-current={activePage === page ? 'page' : undefined}
                key={page}
                onClick={() => selectPage(page)}
                selected={activePage === page}
                sx={{ borderRadius: 1 }}
              >
                <ListItemText primary={page} />
              </ListItemButton>
            ))}
          </List>
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <AppBar
            color="inherit"
            elevation={0}
            position="sticky"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Toolbar sx={{ gap: 2, justifyContent: 'space-between' }}>
              <Typography component="h1" variant="h6">
                {activePage}
              </Typography>
              {(activePage === 'Dashboard' || activePage === 'Tasks') && (
                <TextField
                  label="Search tasks"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  size="small"
                  sx={{ maxWidth: 360, width: '100%' }}
                  value={searchQuery}
                />
              )}
            </Toolbar>
          </AppBar>

          <Container maxWidth="xl" sx={{ py: 3 }}>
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
