import api from './api'

export async function register({ username, email, password }) {
  const { data } = await api.post('/users', { username, email, password })
  return data
}

export async function login({ username, password }) {
  const { data } = await api.post('/login', { username, password })
  return data
}
