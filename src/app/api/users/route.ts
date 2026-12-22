import { NextResponse } from 'next/server'

// Static dummy data for development; swap for a real data source later.
const DUMMY_USERS = [
  { firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@example.com', phone: '+91 98765 43210' },
  { firstName: 'Priya', lastName: 'Nair', email: 'priya.nair@example.com', phone: '+91 98111 22334' },
  { firstName: 'Rohan', lastName: 'Mehta', email: 'rohan.mehta@example.com', phone: '+91 97654 11209' },
  { firstName: 'Ananya', lastName: 'Iyer', email: 'ananya.iyer@example.com', phone: '+91 96321 78450' },
  { firstName: 'Vikram', lastName: 'Rao', email: 'vikram.rao@example.com', phone: '+91 99887 65432' },
  { firstName: 'Meera', lastName: 'Kapoor', email: 'meera.kapoor@example.com', phone: '+91 91234 56789' },
  { firstName: 'Arjun', lastName: 'Reddy', email: 'arjun.reddy@example.com', phone: '+91 90000 12345' },
  { firstName: 'Sneha', lastName: 'Joshi', email: 'sneha.joshi@example.com', phone: '+91 98450 67890' },
  { firstName: 'Kabir', lastName: 'Singh', email: 'kabir.singh@example.com', phone: '+91 97000 54321' },
  { firstName: 'Ishita', lastName: 'Verma', email: 'ishita.verma@example.com', phone: '+91 95555 98765' },
]

export async function GET() {
  return NextResponse.json({ users: DUMMY_USERS })
}
