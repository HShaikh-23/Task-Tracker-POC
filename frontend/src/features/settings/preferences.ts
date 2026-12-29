export type TaskDateFormat = 'MMM d, yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd'
export type ThemePreference = 'Light' | 'Dark' | 'System'

export type Preferences = {
  dateFormat: TaskDateFormat
  theme: ThemePreference
}

export const PREFERENCE_STORAGE_KEY = 'task-tracker.preferences'

export const DEFAULT_PREFERENCES: Preferences = {
  dateFormat: 'MMM d, yyyy',
  theme: 'Light',
}

export const DATE_FORMAT_OPTIONS: readonly TaskDateFormat[] = [
  'MMM d, yyyy',
  'MM/dd/yyyy',
  'yyyy-MM-dd',
]

export const THEME_OPTIONS: readonly ThemePreference[] = [
  'Light',
  'Dark',
  'System',
]

function isTaskDateFormat(value: unknown): value is TaskDateFormat {
  return typeof value === 'string' &&
    DATE_FORMAT_OPTIONS.some((option) => option === value)
}

function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && THEME_OPTIONS.some((option) => option === value)
}

export function parsePreferences(value: string | null): Preferences {
  if (value === null) {
    return DEFAULT_PREFERENCES
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    throw new Error('Invalid saved preferences.')
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('dateFormat' in parsed) ||
    !isTaskDateFormat(parsed.dateFormat) ||
    !('theme' in parsed) ||
    !isThemePreference(parsed.theme)
  ) {
    throw new Error('Invalid saved preferences.')
  }

  return {
    dateFormat: parsed.dateFormat,
    theme: parsed.theme,
  }
}
