export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '0 B'
  }
  if (bytes < 1024) {
    return `${bytes} B`
  }
  const kb = bytes / 1024
  return `${kb.toFixed(kb >= 10 ? 1 : 2)} KB`
}

export function getUtf8ByteLength(text = '') {
  return new TextEncoder().encode(text).length
}

export function formatRuntime(runtimeMs) {
  if (runtimeMs === null || runtimeMs === undefined || Number.isNaN(Number(runtimeMs))) {
    return '—'
  }
  const value = Number(runtimeMs)
  if (value >= 1000) {
    return `${(value / 1000).toFixed(2)} s`
  }
  return `${Math.round(value)} ms`
}

export function formatDate(isoString, options = {}) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  })
}

export function formatDateTime(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
