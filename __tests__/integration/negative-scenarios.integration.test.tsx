import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App, navigate, resetRouter, signIn } from './helpers/app'
import { mockApi } from './helpers/api'

vi.mock('next/navigation', () => import('./helpers/navigation'))

function rowFor(username: string) {
  return screen.getByText(username).closest('tr') as HTMLElement
}

async function openUsersList() {
  navigate('/dashboard/users')
  await screen.findByText('aarav.sharma')
}

describe('missing identity (integration)', () => {
  beforeEach(() => {
    resetRouter()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    window.sessionStorage.clear()
  })

  it('redirects to login when the stored session identity is empty', async () => {
    const fetchMock = mockApi()
    window.sessionStorage.setItem('demo-session-user', '')
    navigate('/dashboard/users')

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'All users' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/users', expect.anything())
  })

  it('does not call the login API when the username is only whitespace', async () => {
    const fetchMock = mockApi()
    render(<App />)

    await userEvent.type(screen.getByLabelText('Username'), '   ')
    await userEvent.type(screen.getByLabelText('Password'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Username is required.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/login', expect.anything())
    expect(window.sessionStorage.getItem('demo-session-user')).toBeNull()
  })

  it('does not call the login API when the password is missing', async () => {
    const fetchMock = mockApi()
    render(<App />)

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Password is required.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/login', expect.anything())
  })

  it('reports both fields when the login form is submitted empty', async () => {
    const fetchMock = mockApi()
    render(<App />)

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Username is required.')).toBeTruthy()
    expect(screen.getByText('Password is required.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('negative user management (integration)', () => {
  beforeEach(() => {
    resetRouter()
    mockApi()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('rejects an add with an invalid email and does not add the user', async () => {
    await signIn()
    await openUsersList()
    navigate('/dashboard/users/add')

    await userEvent.type(screen.getByLabelText('Username'), 'nora.k')
    await userEvent.type(screen.getByLabelText('Full name'), 'Nora K')
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address.')
    expect(screen.getByRole('heading', { name: 'Add users' })).toBeTruthy()

    navigate('/dashboard/users')
    await screen.findByText('aarav.sharma')
    expect(screen.queryByText('nora.k')).toBeNull()
  })

  it('rejects an add with a blank full name', async () => {
    await signIn()
    await openUsersList()
    navigate('/dashboard/users/add')

    await userEvent.type(screen.getByLabelText('Username'), 'nora.k')
    await userEvent.type(screen.getByLabelText('Full name'), '   ')
    await userEvent.type(screen.getByLabelText('Email'), 'nora@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(screen.getByRole('alert').textContent).toBe('Full name is required.')
  })

  it('rejects an edit that takes another user’s username', async () => {
    await signIn()
    await openUsersList()
    navigate('/dashboard/users/1/edit')

    const username = await screen.findByDisplayValue('aarav.sharma')
    await userEvent.clear(username)
    await userEvent.type(username, 'priya.nair')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('alert').textContent).toBe('That username already exists.')

    navigate('/dashboard/users')
    await screen.findByText('aarav.sharma')
    expect(within(rowFor('aarav.sharma')).getByText('Aarav Sharma')).toBeTruthy()
  })

  it('shows "User not found" when editing an id that does not exist', async () => {
    await signIn()
    await openUsersList()

    navigate('/dashboard/users/999/edit')

    expect(await screen.findByText('User not found.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Save changes' })).toBeNull()
  })

  it('keeps the user when the delete confirmation is cancelled', async () => {
    await signIn()
    await openUsersList()
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    await userEvent.click(within(rowFor('aarav.sharma')).getByRole('button', { name: 'Delete' }))

    expect(window.confirm).toHaveBeenCalledWith('Delete aarav.sharma?')
    expect(screen.getByText('aarav.sharma')).toBeTruthy()
  })
})
