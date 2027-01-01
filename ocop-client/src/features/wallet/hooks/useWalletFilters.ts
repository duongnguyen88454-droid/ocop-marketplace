import { useState } from 'react'

export function useWalletFilters() {
  const [keyword, setKeyword] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)

  function search(value: string) {
    setPage(1)
    setKeyword(value)
  }

  function select(key: string, value: string) {
    setPage(1)
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    search('')
    setFilters({})
  }

  function matches(text: string, fields: Record<string, string>) {
    return (
      text.toLowerCase().includes(keyword.trim().toLowerCase()) &&
      Object.entries(fields).every(
        ([key, value]) => !filters[key] || filters[key] === value,
      )
    )
  }

  return {
    page,
    setPage,
    matches,
    controls: { keyword, search, filters, select, reset },
  }
}
