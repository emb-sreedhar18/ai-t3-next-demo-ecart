import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Toast from '../src/components/toast'
import { useToast, type ToastVariant } from '../src/hooks/use-toast'

function Example() {
  const { toast, showToast, dismissToast } = useToast()
  const variants: ToastVariant[] = ['success', 'error', 'info', 'warning']
  return (
    <>
      {variants.map((variant) => (
        <button key={variant} onClick={() => showToast(`${variant} message`, variant)}>
          Show {variant}
        </button>
      ))}
      <button onClick={() => showToast('Persistent warning', 'warning', null)}>Show persistent</button>
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  )
}

describe('toast notifications', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it.each(['success', 'error', 'info', 'warning'] as const)(
    'announces and dismisses %s messages',
    (variant) => {
      render(<Example />)
      fireEvent.click(screen.getByRole('button', { name: `Show ${variant}` }))
      expect(screen.getByRole(variant === 'error' ? 'alert' : 'status').textContent).toBe(`${variant} message`)
      fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
      expect(screen.queryByText(`${variant} message`)).toBeNull()
    },
  )

  it('resets the timeout when a notification is replaced, even with the same message', () => {
    render(<Example />)
    fireEvent.click(screen.getByRole('button', { name: 'Show success' }))
    act(() => vi.advanceTimersByTime(7000))
    fireEvent.click(screen.getByRole('button', { name: 'Show success' }))
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText('success message')).toBeTruthy()
    act(() => vi.advanceTimersByTime(7000))
    expect(screen.queryByText('success message')).toBeNull()
  })

  it('retains a persistent warning until dismissed', () => {
    render(<Example />)
    fireEvent.click(screen.getByRole('button', { name: 'Show persistent' }))
    act(() => vi.advanceTimersByTime(10000))
    expect(screen.getByRole('status').textContent).toBe('Persistent warning')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByText('Persistent warning')).toBeNull()
  })
})
