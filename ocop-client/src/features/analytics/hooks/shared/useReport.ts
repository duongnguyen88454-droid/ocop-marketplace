import { useEffect, useState } from 'react'
export function useReport<T>(
  fetchReport: (params: object, signal: AbortSignal) => Promise<T>,
  params: object,
) {
  const key = JSON.stringify(params)
  const [result, setResult] = useState<{ key: string; data?: T; error?: boolean }>()
  const [attempt, retry] = useState(0)
  const request = key + ':' + attempt
  useEffect(() => {
    const controller = new AbortController()
    fetchReport(JSON.parse(key), controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key: request, data })
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ key: request, error: true })
      })
    return () => controller.abort()
  }, [fetchReport, key, request])
  return { ...(result?.key === request ? result : {}), retry: () => retry((n) => n + 1) }
}
