import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginForm from '../components/login-form'
import { getSessionUser } from '../services/session'

const replace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('LoginForm', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    window.sessionStorage.clear()
  })

  it('shows required-field errors and does not call the API when submitted empty', async () => {
    render(<LoginForm />)

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Username is required.')).toBeTruthy()
    expect(screen.getByText('Password is required.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('treats a whitespace-only username as missing', async () => {
    render(<LoginForm />)

    await userEvent.type(screen.getByLabelText('Username'), '   ')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Username is required.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('validates on blur and toggles password visibility', async () => {
    render(<LoginForm />)

    const username = screen.getByLabelText('Username')
    await userEvent.click(username)
    await userEvent.tab()
    expect(screen.getByText('Username is required.')).toBeTruthy()

    const password = screen.getByLabelText('Password')
    expect(password.getAttribute('type')).toBe('password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password.getAttribute('type')).toBe('text')
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('posts trimmed credentials, stores the session, and redirects on success', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { username: 'admin' }))
    render(<LoginForm />)

    await userEvent.type(screen.getByLabelText('Username'), '  admin  ')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/dashboard'))
    expect(fetchMock).toHaveBeenCalledWith('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin' }),
    })
    expect(getSessionUser()).toBe('admin')
  })

  it('shows the server error message when credentials are rejected', async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { error: 'Invalid username or password.' }))
    render(<LoginForm />)

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Incorrect username or password.')
    expect(replace).not.toHaveBeenCalled()
    expect(getSessionUser()).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByText('Incorrect username or password.')).toBeNull()
  })

  it('shows a generic message when the server error has no body', async () => {
    fetchMock.mockResolvedValue(new Response('oops', { status: 500 }))
    render(<LoginForm />)

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Login failed. Please try again.')).toBeTruthy()
  })

  it('shows a connection message when the request fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    render(<LoginForm />)

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Could not reach the server. Please try again.')).toBeTruthy()
  })
})
