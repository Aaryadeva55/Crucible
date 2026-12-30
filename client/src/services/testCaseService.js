import api from './api'

export async function getTestCases(problemId) {
  const { data } = await api.get(`/problems/${encodeURIComponent(problemId)}/testcases`)
  return data
}

export async function createTestCase(problemId, { input, expectedOutput }) {
  const { data } = await api.post(`/problems/${encodeURIComponent(problemId)}/testcases`, {
    input,
    expectedOutput,
  })
  return data
}

export async function updateTestCase(id, payload) {
  const { data } = await api.patch(`/testcases/${encodeURIComponent(id)}`, payload)
  return data
}

export async function deleteTestCase(id) {
  await api.delete(`/testcases/${encodeURIComponent(id)}`)
}
