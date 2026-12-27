import { useCallback, useState } from 'react'

const STORAGE_KEY = 'ocop_recent_searches'
const MAX_RECENT_ITEMS = 5

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_ITEMS)
  } catch {
    return []
  }
}

function writeRecentSearches(items: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

// Hook quản lý tối đa 5 từ khóa tìm kiếm gần đây trong localStorage
export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readRecentSearches(),
  )

  const addRecent = useCallback((keyword: string) => {
    const trimmed = keyword.trim()
    if (!trimmed) return

    setRecentSearches((prev) => {
      const next = [
        trimmed,
        ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, MAX_RECENT_ITEMS)
      writeRecentSearches(next)
      return next
    })
  }, [])

  const removeRecent = useCallback((keyword: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== keyword)
      writeRecentSearches(next)
      return next
    })
  }, [])

  const clearRecent = useCallback(() => {
    setRecentSearches([])
    writeRecentSearches([])
  }, [])

  return { recentSearches, addRecent, removeRecent, clearRecent }
}

