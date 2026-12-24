'use client'

import { useCallback, useEffect, useState } from 'react'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export type ToastMessage = {
  message: string
  variant: ToastVariant
  duration: number | null
}

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const showToast = useCallback((message: string, variant: ToastVariant, duration: number | null = 8000) => {
    setToast({ message, variant, duration })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast || toast.duration === null) return
    const timer = window.setTimeout(dismissToast, toast.duration)
    return () => window.clearTimeout(timer)
  }, [toast, dismissToast])

  return { toast, showToast, dismissToast }
}
