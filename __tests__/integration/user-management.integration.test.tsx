import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { navigate, resetRouter, signIn } from './helpers/app'
import { mockApi } from './helpers/api'

vi.mock('next/navigation', () => import('./helpers/navigation'))

// Opens the users list and waits for the API data to appear in the table.
async function openUsersList() {
  navigate('/dashboard/users')
  await screen.findByText('aarav.sharma')
}

function rowFor(username: string) {
  const cell = screen.getByText(username)
  return cell.closest('tr') as HTMLElement
}

describe('user management (integration)', () => {
  beforeEach(() => {
    resetRouter()
    mockApi()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    window.sessionStorage.clear()
  })

  it('lists every user returned by the users API', async () => {
    await signIn()
    await openUsersList()

    const rows = screen.getAllByRole('row')
    // One header row plus the ten users from the API.
    expect(rows).toHaveLength(11)
    expect(within(rowFor('priya.nair')).getByText('Priya Nair')).toBeTruthy()
  })

  it('adds a new user and shows them in the list', async () => {
    await signIn()
    await openUsersList()
    navigate('/dashboard/users/add')

    await userEvent.type(screen.getByLabelText('Username'), 'kabir.singh2')
    await userEvent.type(screen.getByLabelText('Full name'), 'Kabir Singh')
    await userEvent.type(screen.getByLabelText('Email'), 'kabir2@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(await screen.findByRole('heading', { name: 'All users' })).toBeTruthy()
    expect(within(rowFor('kabir.singh2')).getByText('Kabir Singh')).toBeTruthy()
  })

  it('rejects a username that already came from the API', async () => {
    await signIn()
    await openUsersList()
    navigate('/dashboard/users/add')

    await userEvent.type(screen.getByLabelText('Username'), 'PRIYA.NAIR')
    await userEvent.type(screen.getByLabelText('Full name'), 'Someone Else')
    await userEvent.type(screen.getByLabelText('Email'), 'other@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toBe('That username already exists.')
    expect(screen.getByRole('heading', { name: 'Add users' })).toBeTruthy()
  })

  it('edits a user and shows the saved values in the list', async () => {
    await signIn()
    await openUsersList()

    // The Edit control is a Next.js link; follow its href the same way the router would.
    const editLink = within(rowFor('aarav.sharma')).getByRole('link', { name: 'Edit' })
    expect(editLink.getAttribute('href')).toBe('/dashboard/users/1/edit')
    navigate('/dashboard/users/1/edit')

    const fullName = await screen.findByDisplayValue('Aarav Sharma')
    await userEvent.clear(fullName)
    await userEvent.type(fullName, 'Aarav K. Sharma')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { name: 'All users' })).toBeTruthy()
    expect(within(rowFor('aarav.sharma')).getByText('Aarav K. Sharma')).toBeTruthy()
  })

  it('keeps deactivation when navigating away and back', async () => {
    await signIn()
    await openUsersList()

    await userEvent.click(within(rowFor('aarav.sharma')).getByRole('button', { name: 'Deactivate' }))
    navigate('/dashboard/users/add')
    navigate('/dashboard/users')

    await screen.findByText('aarav.sharma')
    expect(within(rowFor('aarav.sharma')).getByText('Inactive')).toBeTruthy()
  })

  it('removes a user only after the delete is confirmed', async () => {
    await signIn()
    await openUsersList()
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    await userEvent.click(within(rowFor('aarav.sharma')).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(screen.queryByText('aarav.sharma')).toBeNull())
    expect(screen.getByText('priya.nair')).toBeTruthy()
  })

  it('shows an error on the list when the users API fails', async () => {
    vi.unstubAllGlobals()
    mockApi({ usersStatus: 500 })
    await signIn()

    navigate('/dashboard/users')

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toContain('Request failed with status 500')
    expect(screen.queryByRole('table')).toBeNull()
  })
})
