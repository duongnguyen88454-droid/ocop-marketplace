import { useEffect, useState } from 'react'
import { getApiErrorMessage } from '@/utils/apiError'

export function useWalletQuery<T>(
  load: (signal: AbortSignal) => Promise<T>,
  fallback: string,
) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    load(signal).then(
      (value) => {
        if (signal.aborted) return
        setData(value)
        setError('')
      },
      (reason) => {
        if (signal.aborted) return
        setData(undefined)
        setError(getApiErrorMessage(reason, fallback))
      },
    )
    return () => controller.abort()
  }, [load, fallback, attempt])

  function retry() {
    setError('')
    setAttempt((previous) => previous + 1)
  }

  return { data, setData, error, retry }
}
