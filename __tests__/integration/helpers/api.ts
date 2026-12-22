import { vi } from 'vitest'
import { POST as loginPost } from '../../../src/app/api/login/route'
import { GET as usersGet } from '../../../src/app/api/users/route'

type MockApiOptions = {
  // When set, GET /api/users responds with this status instead of the real data.
  usersStatus?: number
}

// Routes fetch calls to the real route handlers so the client code talks to actual server logic.
export function mockApi({ usersStatus }: MockApiOptions = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input), 'http://localhost')
    const method = (init?.method ?? 'GET').toUpperCase()

    if (url.pathname === '/api/login' && method === 'POST') {
      return loginPost(new Request(url, init))
    }
    if (url.pathname === '/api/users' && method === 'GET') {
      return usersStatus ? new Response('Server error', { status: usersStatus }) : usersGet()
    }
    return new Response('Not found', { status: 404 })
  })

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
