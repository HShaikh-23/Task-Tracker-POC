import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SettingsPage from './SettingsPage'
import type { Preferences } from './preferences'

const defaultPreferences: Preferences = {
  dateFormat: 'MMM d, yyyy',
  theme: 'Light',
}

describe('SettingsPage', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the default date format and Light theme', () => {
    render(
      <SettingsPage
        onPreferencesChange={vi.fn()}
        preferences={defaultPreferences}
      />,
    )

    expect(screen.getByRole('combobox', { name: 'Date format' })).toHaveTextContent(
      'MMM d, yyyy',
    )
    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveTextContent(
      'Light',
    )
  })

  it('offers the supported date formats and theme modes', () => {
    render(
      <SettingsPage
        onPreferencesChange={vi.fn()}
        preferences={defaultPreferences}
      />,
    )

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Date format' }))
    const dateOptions = screen.getAllByRole('option')
    expect(dateOptions.map((option) => option.textContent)).toEqual([
      'MMM d, yyyy',
      'MM/dd/yyyy',
      'yyyy-MM-dd',
    ])
    fireEvent.click(screen.getByRole('option', { name: 'yyyy-MM-dd' }))

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Theme' }))
    const themeMenu = screen.getByRole('listbox')
    expect(
      within(themeMenu)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Light', 'Dark', 'System'])
  })

  it('persists preference changes through the supplied callback', () => {
    const onPreferencesChange = vi.fn()
    render(
      <SettingsPage
        onPreferencesChange={onPreferencesChange}
        preferences={defaultPreferences}
      />,
    )

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Date format' }))
    fireEvent.click(screen.getByRole('option', { name: 'MM/dd/yyyy' }))

    expect(onPreferencesChange).toHaveBeenCalledWith({
      dateFormat: 'MM/dd/yyyy',
      theme: 'Light',
    })
  })

  it('surfaces preference storage errors', () => {
    render(
      <SettingsPage
        loadError="Saved settings could not be loaded."
        onPreferencesChange={vi.fn()}
        preferences={defaultPreferences}
        saveError="Settings could not be saved."
      />,
    )

    const alerts = screen.getAllByRole('alert')
    expect(alerts[0]).toHaveTextContent(
      'Saved settings could not be loaded.',
    )
    expect(alerts[1]).toHaveTextContent('Settings could not be saved.')
  })
})
