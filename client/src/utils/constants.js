export const LANGUAGES = [
  { value: 'cpp', label: 'C++', monacoLanguage: 'cpp' },
  { value: 'java', label: 'Java', monacoLanguage: 'java' },
  { value: 'python', label: 'Python', monacoLanguage: 'python' },
  { value: 'javascript', label: 'JavaScript', monacoLanguage: 'javascript' },
]

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

export const DIFFICULTY_BADGE_VARIANT = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
}

export const SUBMISSION_STATUS = {
  Pending: { label: 'Pending', variant: 'default', isTerminal: false },
  Running: { label: 'Running', variant: 'info', isTerminal: false },
  Accepted: { label: 'Accepted', variant: 'success', isTerminal: true },
  'Wrong Answer': { label: 'Wrong Answer', variant: 'danger', isTerminal: true },
  'Runtime Error': { label: 'Runtime Error', variant: 'orange', isTerminal: true },
  'Compilation Error': { label: 'Compilation Error', variant: 'warning', isTerminal: true },
  'Time Limit Exceeded': { label: 'Time Limit Exceeded', variant: 'warning', isTerminal: true },
  'Memory Limit Exceeded': { label: 'Memory Limit Exceeded', variant: 'purple', isTerminal: true },
  'Output Limit Exceeded': { label: 'Output Limit Exceeded', variant: 'orange', isTerminal: true },
  'Internal Error': { label: 'Internal Error', variant: 'default', isTerminal: true },
}

export const MAX_CODE_BYTES = 100 * 1024
