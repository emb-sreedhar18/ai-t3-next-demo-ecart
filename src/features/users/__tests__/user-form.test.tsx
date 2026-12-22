import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import UserForm from '../components/user-form'

describe('UserForm', () => {
  it('submits the entered values and calls onSuccess when onSubmit succeeds', async () => {
    const onSubmit = vi.fn().mockReturnValue(null)
    const onSuccess = vi.fn()
    render(<UserForm submitLabel="Add user" onSubmit={onSubmit} onSuccess={onSuccess} />)

    await userEvent.type(screen.getByLabelText('Username'), 'asharma')
    await userEvent.type(screen.getByLabelText('Full name'), 'Aarav Sharma')
    await userEvent.type(screen.getByLabelText('Email'), 'aarav@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(onSubmit).toHaveBeenCalledWith({
      username: 'asharma',
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
    })
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it('pre-fills fields from initialValues', () => {
    render(
      <UserForm
        submitLabel="Save changes"
        initialValues={{ username: 'priya', fullName: 'Priya Nair', email: 'priya@example.com' }}
        onSubmit={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    expect((screen.getByLabelText('Username') as HTMLInputElement).value).toBe('priya')
    expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('Priya Nair')
    expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('priya@example.com')
  })

  it('shows the returned error and does not call onSuccess', async () => {
    const onSuccess = vi.fn()
    render(
      <UserForm
        submitLabel="Add user"
        onSubmit={() => 'That username already exists.'}
        onSuccess={onSuccess}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))

    expect(screen.getByRole('alert').textContent).toBe('That username already exists.')
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('clears the error once the user edits a field', async () => {
    render(
      <UserForm submitLabel="Add user" onSubmit={() => 'Full name is required.'} onSuccess={vi.fn()} />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Add user' }))
    expect(screen.getByRole('alert')).toBeTruthy()

    await userEvent.type(screen.getByLabelText('Username'), 'a')

    expect(screen.queryByRole('alert')).toBeNull()
  })
})
