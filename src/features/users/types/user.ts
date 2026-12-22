export type User = {
  id: string
  username: string
  fullName: string
  email: string
  active: boolean
}

export type UserInput = Pick<User, 'username' | 'fullName' | 'email'>

export type ApiUser = {
  firstName: string
  lastName: string
  email: string
  phone: string
}
