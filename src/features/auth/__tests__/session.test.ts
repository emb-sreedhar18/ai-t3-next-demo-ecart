import { afterEach, describe, expect, it } from 'vitest'
import { getSessionUser, clearSessionUser, setSessionUser } from '../services/session'

describe('session storage helpers', () => {
  afterEach(() => {
    window.sessionStorage.clear()
  })

  it('returns null when no user is stored', () => {
    expect(getSessionUser()).toBeNull()
  })

  it('stores and reads back the session user', () => {
    setSessionUser('admin')

    expect(getSessionUser()).toBe('admin')
  })

  it('clears the session user', () => {
    setSessionUser('admin')

    clearSessionUser()

    expect(getSessionUser()).toBeNull()
  })
})
