import { Alert, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import {
  DATE_FORMAT_OPTIONS,
  THEME_OPTIONS,
  type Preferences,
} from './preferences'

type SettingsPageProps = {
  preferences: Preferences
  onPreferencesChange: (preferences: Preferences) => void
  loadError?: string
  saveError?: string
}

export default function SettingsPage({
  preferences,
  onPreferencesChange,
  loadError,
  saveError,
}: SettingsPageProps) {
  function changeDateFormat(value: string) {
    const dateFormat = DATE_FORMAT_OPTIONS.find((option) => option === value)
    if (dateFormat) {
      onPreferencesChange({ ...preferences, dateFormat })
    }
  }

  function changeTheme(value: string) {
    const theme = THEME_OPTIONS.find((option) => option === value)
    if (theme) {
      onPreferencesChange({ ...preferences, theme })
    }
  }

  return (
    <Stack component="main" spacing={3}>
      <Stack spacing={1}>
        <Typography component="h2" sx={{ fontWeight: 600 }} variant="h4">
          Settings
        </Typography>
        <Typography color="text.secondary">
          Choose how task dates and the app appearance are displayed.
        </Typography>
      </Stack>
      {loadError && (
        <Alert role="alert" severity="error">
          {loadError}
        </Alert>
      )}
      {saveError && (
        <Alert role="alert" severity="error">
          {saveError}
        </Alert>
      )}

      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3} sx={{ maxWidth: 480 }}>
          <TextField
            label="Date format"
            onChange={(event) => changeDateFormat(event.target.value)}
            select
            value={preferences.dateFormat}
          >
            {DATE_FORMAT_OPTIONS.map((dateFormat) => (
              <MenuItem key={dateFormat} value={dateFormat}>
                {dateFormat}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Theme"
            onChange={(event) => changeTheme(event.target.value)}
            select
            value={preferences.theme}
          >
            {THEME_OPTIONS.map((theme) => (
              <MenuItem key={theme} value={theme}>
                {theme}
              </MenuItem>
            ))}
          </TextField>

          {preferences.theme === 'System' && (
            <Typography color="text.secondary">
              The app follows your device appearance preference.
            </Typography>
          )}
        </Stack>
      </Paper>
    </Stack>
  )
}
