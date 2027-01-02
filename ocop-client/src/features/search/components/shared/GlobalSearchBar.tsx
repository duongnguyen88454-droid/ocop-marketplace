import { useState } from 'react'
import { useNavigate } from 'react-router'

import { SearchBar } from '@/components/common'
import { trackEvent } from '@/features/analytics'

import { useRecentSearches } from '../../hooks/useRecentSearches'
import { useSearchSuggest } from '../../hooks/useSearchSuggest'
import type { SearchSuggestProductItem } from '../../types/search.types'
import { SearchSuggestDropdown } from './SearchSuggestDropdown'

interface GlobalSearchBarProps {
  placeholder?: string
  enableShortcut?: boolean
  shortcut?: string
  className?: string
}

// Thanh tìm kiếm toàn cục: tái sử dụng <SearchBar /> có sẵn + gắn dropdown gợi ý tối đa 5 sản phẩm
export function GlobalSearchBar({
  placeholder = 'Tìm kiếm sản phẩm, hợp tác xã...',
  enableShortcut = true,
  shortcut = 'Ctrl K',
  className,
}: GlobalSearchBarProps) {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const { products, isLoading, hasSearched } = useSearchSuggest(keyword)
  const { recentSearches, addRecent, removeRecent, clearRecent } =
    useRecentSearches()

  const handleSearch = (nextKeyword: string) => {
    const trimmed = nextKeyword.trim()
    setKeyword('')
    if (trimmed) {
      addRecent(trimmed)
      trackEvent({
        eventType: 'SEARCH',
        metadata: { keyword: trimmed },
      })
      navigate(`/products?keyword=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/products')
    }
  }

  return (
    <SearchBar
      value={keyword}
      onValueChange={setKeyword}
      onSearch={handleSearch}
      clearOnSearch
      placeholder={placeholder}
      enableShortcut={enableShortcut}
      shortcut={shortcut}
      loading={isLoading}
      className={className}
      renderDropdown={({ close }) => (
        <SearchSuggestDropdown
          keyword={keyword}
          products={products}
          isLoading={isLoading}
          hasSearched={hasSearched}
          recentSearches={recentSearches}
          onSelectProduct={(product: SearchSuggestProductItem) => {
            addRecent(keyword.trim() || product.name)
            setKeyword('')
            close()
            navigate(`/products/${product.id}`)
          }}
          onSelectKeyword={(pickedKeyword: string) => {
            close()
            handleSearch(pickedKeyword)
          }}
          onRemoveRecent={removeRecent}
          onClearRecent={clearRecent}
        />
      )}
    />
  )
}

