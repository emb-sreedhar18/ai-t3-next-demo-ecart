import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App, navigate, resetRouter, signIn } from './helpers/app'
import { mockApi } from './helpers/api'

vi.mock('next/navigation', () => import('./helpers/navigation'))

describe('authentication flow (integration)', () => {
  beforeEach(() => {
    resetRouter()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    window.sessionStorage.clear()
  })

  it('signs in through the API, stores the session, and loads the dashboard', async () => {
    const fetchMock = mockApi()

    await signIn()

    expect(screen.getByText('Welcome, admin.')).toBeTruthy()
    expect(window.sessionStorage.getItem('demo-session-user')).toBe('admin')
    expect(fetchMock).toHaveBeenCalledWith('/api/login', expect.objectContaining({ method: 'POST' }))
    expect(fetchMock).toHaveBeenCalledWith('/api/users', expect.anything())
  })

  it('keeps the user on the login page when the API rejects the password', async () => {
    mockApi()
    render(<App />)

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Incorrect username or password.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(window.sessionStorage.getItem('demo-session-user')).toBeNull()
  })

  it('does not load dashboard data for an unauthenticated visitor', async () => {
    const fetchMock = mockApi()
    navigate('/dashboard/users')

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/users', expect.anything())
  })

  it('restores the dashboard from the stored session after a reload', async () => {
    mockApi()
    const first = render(<App />)
    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    await screen.findByRole('heading', { name: 'Dashboard' })
    first.unmount()

    navigate('/dashboard')
    render(<App />)

    expect(await screen.findByText('Welcome, admin.')).toBeTruthy()
  })

  it('logs out, clears the session, and blocks dashboard access afterwards', async () => {
    mockApi()
    await signIn()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(window.sessionStorage.getItem('demo-session-user')).toBeNull()

    navigate('/dashboard/users')
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy())
    expect(screen.queryByRole('heading', { name: 'All users' })).toBeNull()
  })
})
