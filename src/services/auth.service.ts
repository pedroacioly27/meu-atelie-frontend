import api from './api'

import type {
  LoginResponse,
  User,
} from '../types'

export async function login(
  email: string,
  password: string,
) {
  const { data } = await api.post<LoginResponse>(
    '/auth/login',
    {
      email,
      password,
    },
  )

  return data
}

export async function getMe() {
  const { data } = await api.get<User>('/users/me')

  return data
}