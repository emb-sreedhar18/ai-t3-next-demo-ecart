import { NextResponse } from 'next/server'

// Temporary hardcoded credentials; replace with a real user store later.
const VALID_USERNAME = 'admin'
const VALID_PASSWORD = 'admin'

function hasValidCredentials(body: unknown): boolean {
  if (typeof body !== 'object' || body === null) return false
  const { username, password } = body as Record<string, unknown>
  return username === VALID_USERNAME && password === VALID_PASSWORD
}

// Checks the posted credentials: 400 for malformed JSON, 401 for wrong credentials, 200 on success.
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  if (!hasValidCredentials(body)) {
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 })
  }

  return NextResponse.json({ username: VALID_USERNAME })
}
