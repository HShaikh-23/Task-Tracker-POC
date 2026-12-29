import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './api/client'
import App from './App'

vi.mock('./api/client', () => ({
  apiClient: {
    DELETE: vi.fn(),
    GET: vi.fn(),
    POST: vi.fn(),
    PUT: vi.fn(),
  },
}))

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.mocked(apiClient.GET).mockReset()
    vi.mocked(apiClient.GET).mockResolvedValue({
      data: [],
      response: new Response(),
    })
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('keeps Dashboard, Tasks, Reports, and Settings in persistent navigation', async () => {
    render(<App />)

    const navigation = screen.getByRole('navigation', { name: 'Primary navigation' })
    for (const destination of ['Dashboard', 'Tasks', 'Reports', 'Settings']) {
      expect(
        within(navigation).getByRole('button', { name: destination }),
      ).toBeInTheDocument()
    }

    fireEvent.click(within(navigation).getByRole('button', { name: 'Reports' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Reports' }),
    ).toBeInTheDocument()
    expect(
      within(navigation).getByRole('button', { name: 'Reports' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('persists display choices and applies the System device theme', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      }),
    )
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Date format' }))
    fireEvent.click(screen.getByRole('option', { name: 'yyyy-MM-dd' }))
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Theme' }))
    fireEvent.click(screen.getByRole('option', { name: 'System' }))

    expect(window.localStorage.getItem('task-tracker.preferences')).toBe(
      JSON.stringify({ dateFormat: 'yyyy-MM-dd', theme: 'System' }),
    )
    expect(screen.getByTestId('app-shell')).toHaveAttribute(
      'data-color-mode',
      'dark',
    )
  })
})
