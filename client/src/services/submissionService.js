import api from './api'

export async function getSubmissions({ problem, page, limit, sort } = {}) {
  const params = {}
  if (problem) params.problem = problem
  if (page !== undefined) params.page = page
  if (limit !== undefined) params.limit = limit
  if (sort) params.sort = sort

  const { data } = await api.get('/submissions', { params })
  return data
}

export async function getSubmissionById(id) {
  const { data } = await api.get(`/submissions/${encodeURIComponent(id)}`)
  return data
}
