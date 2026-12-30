import api from './api'

export async function getUserProfile(username) {
  const { data } = await api.get(`/users/${encodeURIComponent(username)}`)
  return data
}

export async function getUserStats(username) {
  const { data } = await api.get(`/users/${encodeURIComponent(username)}/stats`)
  return data
}
