import api from './api'

export async function getProblems() {
  const { data } = await api.get('/problems')
  return data
}

export async function getMyProblems() {
  const { data } = await api.get('/problems/mine')
  return data
}

export async function getProblemBySlug(slug) {
  const { data } = await api.get(`/problems/${encodeURIComponent(slug)}`)
  return data
}

export async function createProblem(payload) {
  const { data } = await api.post('/problems', payload)
  return data
}

export async function updateProblem(slug, payload) {
  const { data } = await api.patch(`/problems/${encodeURIComponent(slug)}`, payload)
  return data
}

export async function deleteProblem(slug) {
  await api.delete(`/problems/${encodeURIComponent(slug)}`)
}

export async function publishProblem(slug) {
  const { data } = await api.patch(`/problems/${encodeURIComponent(slug)}/publish`)
  return data
}

export async function unpublishProblem(slug) {
  const { data } = await api.patch(`/problems/${encodeURIComponent(slug)}/unpublish`)
  return data
}

export async function submitSolution(slug, { language, code }) {
  const { data } = await api.post(`/problems/${encodeURIComponent(slug)}/submit`, {
    language,
    code,
  })
  return data
}
