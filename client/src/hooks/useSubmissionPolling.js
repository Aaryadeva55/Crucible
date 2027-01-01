import { useCallback, useEffect, useRef, useState } from 'react'
import { normalizeApiError, submissionService } from '../services'
import { SUBMISSION_STATUS } from '../utils/constants'

const INITIAL_DELAY_MS = 1000
const MAX_DELAY_MS = 2500
const MAX_POLL_ATTEMPTS = 30
const MAX_CONSECUTIVE_ERRORS = 3

function isTerminalStatus(status) {
  return Boolean(SUBMISSION_STATUS[status]?.isTerminal)
}

export default function useSubmissionPolling() {
  const [submission, setSubmission] = useState(null)
  const [isPolling, setIsPolling] = useState(false)
  const [pollError, setPollError] = useState('')
  const [timedOut, setTimedOut] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const timerRef = useRef(null)
  const activeRunIdRef = useRef(0)
  const mountedRef = useRef(true)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const stopPolling = useCallback(() => {
    activeRunIdRef.current += 1
    clearTimer()
    if (mountedRef.current) {
      setIsPolling(false)
    }
  }, [clearTimer])

  const reset = useCallback(() => {
    stopPolling()
    setSubmission(null)
    setPollError('')
    setTimedOut(false)
    setAttempts(0)
  }, [stopPolling])

  const pollOnce = useCallback(
    async (submissionId, runId, attemptNumber, consecutiveErrors) => {
      if (!mountedRef.current || activeRunIdRef.current !== runId) {
        return
      }

      try {
        const data = await submissionService.getSubmissionById(submissionId)
        if (!mountedRef.current || activeRunIdRef.current !== runId) {
          return
        }

        setSubmission(data)
        setPollError('')
        setAttempts(attemptNumber)

        if (isTerminalStatus(data.status)) {
          setIsPolling(false)
          setTimedOut(false)
          return
        }

        if (attemptNumber >= MAX_POLL_ATTEMPTS) {
          setIsPolling(false)
          setTimedOut(true)
          return
        }

        const nextDelay = Math.min(
          INITIAL_DELAY_MS + Math.floor(attemptNumber / 3) * 350,
          MAX_DELAY_MS,
        )

        timerRef.current = setTimeout(() => {
          pollOnce(submissionId, runId, attemptNumber + 1, 0)
        }, nextDelay)
      } catch (err) {
        if (!mountedRef.current || activeRunIdRef.current !== runId) {
          return
        }

        const normalized = normalizeApiError(err, 'Failed to check submission status.')
        const nextErrors = consecutiveErrors + 1

        // Stop immediately on auth/permission/not-found errors
        if (
          normalized.status === 401 ||
          normalized.status === 403 ||
          normalized.status === 404 ||
          nextErrors >= MAX_CONSECUTIVE_ERRORS
        ) {
          setPollError(normalized.message)
          setIsPolling(false)
          return
        }

        timerRef.current = setTimeout(() => {
          pollOnce(submissionId, runId, attemptNumber + 1, nextErrors)
        }, MAX_DELAY_MS)
      }
    },
    [],
  )

  const startPolling = useCallback(
    (initialSubmissionOrId) => {
      clearTimer()
      const runId = activeRunIdRef.current + 1
      activeRunIdRef.current = runId

      const isObject =
        initialSubmissionOrId && typeof initialSubmissionOrId === 'object'
      const submissionId = isObject
        ? initialSubmissionOrId.id
        : initialSubmissionOrId

      if (!submissionId) return

      setPollError('')
      setTimedOut(false)
      setAttempts(0)

      if (isObject) {
        setSubmission(initialSubmissionOrId)
        if (isTerminalStatus(initialSubmissionOrId.status)) {
          setIsPolling(false)
          return
        }
      }

      setIsPolling(true)
      timerRef.current = setTimeout(() => {
        pollOnce(submissionId, runId, 1, 0)
      }, INITIAL_DELAY_MS)
    },
    [clearTimer, pollOnce],
  )

  const checkNow = useCallback(
    async (submissionIdOverride) => {
      const targetId = submissionIdOverride || submission?.id
      if (!targetId) return

      clearTimer()
      const runId = activeRunIdRef.current + 1
      activeRunIdRef.current = runId

      setPollError('')
      setTimedOut(false)
      setIsPolling(true)
      await pollOnce(targetId, runId, 1, 0)
    },
    [submission, clearTimer, pollOnce],
  )

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      activeRunIdRef.current += 1
      clearTimer()
    }
  }, [clearTimer])

  return {
    submission,
    isPolling,
    pollError,
    timedOut,
    attempts,
    startPolling,
    stopPolling,
    checkNow,
    reset,
  }
}
