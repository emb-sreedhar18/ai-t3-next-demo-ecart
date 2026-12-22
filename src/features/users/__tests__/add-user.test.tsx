import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddUserPage from '../components/add-user'
import { DashboardProvider } from '../hooks/dashboard-context'

const push = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}))

function renderPage() {
  return render(
    <DashboardProvider username="admin">
      <AddUserPage />
    </DashboardProvider>,
  )
}

describe('AddUserPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('adds the user and navigates back to the list', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })))
    renderPage()

    await userEvent.type(screen.getByLabelText('Username'), 'kabir')
    await userEvent.type(screen.getByLabelText('Full name'), 'Kabir Singh')
    await userEvent.type(screen.getByLabelText('Email'), 'kabir@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(push).toHaveBeenCalledWith('/dashboard/users')
  })

  it('shows a validation error and stays on the page for an invalid email', async () => {
    renderPage()

    await userEvent.type(screen.getByLabelText('Username'), 'kabir')
    await userEvent.type(screen.getByLabelText('Full name'), 'Kabir Singh')
    await userEvent.type(screen.getByLabelText('Email'), 'bad-email')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address.')
    expect(push).not.toHaveBeenCalled()
  })
})
