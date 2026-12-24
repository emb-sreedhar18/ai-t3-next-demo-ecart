'use client'

import type { ToastMessage } from '../hooks/use-toast'

export type ToastProps = {
  toast: ToastMessage | null
  onDismiss: () => void
}

const variantClasses = {
  success: 'bg-green-800',
  error: 'bg-red-800',
  info: 'bg-blue-800',
  warning: 'bg-amber-900',
}

export default function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      className={toast ? `fixed inset-x-4 bottom-6 z-50 mx-auto flex w-fit max-w-sm items-start gap-4 rounded-md px-4 py-3 text-sm text-white shadow-lg ${variantClasses[toast.variant]}` : undefined}
    >
      <span role="status" aria-atomic="true" className="min-w-0 break-words">
        {toast?.variant !== 'error' && toast?.message}
      </span>
      {toast?.variant === 'error' && (
        <span role="alert" aria-atomic="true" className="min-w-0 break-words">{toast.message}</span>
      )}
      {toast && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="shrink-0 rounded px-1 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-hidden="true">&times;</span>
        </button>
      )}
    </div>
  )
}
