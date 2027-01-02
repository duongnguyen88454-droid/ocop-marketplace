import * as React from 'react'
import { Loader2Icon, SearchIcon, XIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

export interface SearchBarProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  suggestions?: string[]
  maxSuggestions?: number
  renderDropdown?: (ctx: { close: () => void }) => React.ReactNode
  shortcut?: string
  enableShortcut?: boolean
  clearOnSearch?: boolean
  loading?: boolean
  disabled?: boolean
  className?: string
}

function highlightMatch(text: string, query: string) {
  const q = query.trim()
  if (!q) return text
  const index = text.toLowerCase().indexOf(q.toLowerCase())
  if (index < 0) return text

  return (
    <>
      {text.slice(0, index)}
      <span className="font-semibold text-primary">
        {text.slice(index, index + q.length)}
      </span>
      {text.slice(index + q.length)}
    </>
  )
}

// Thanh tìm kiếm dùng chung (dựa trên @reactframe/search-bar):
// hỗ trợ gợi ý trực tiếp, điều hướng phím mũi tên, nút xóa nhanh, spinner và phím tắt Ctrl+K
export function SearchBar({
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  placeholder = 'Tìm kiếm sản phẩm...',
  suggestions = [],
  maxSuggestions = 6,
  renderDropdown,
  shortcut = 'Ctrl K',
  enableShortcut = true,
  clearOnSearch = false,
  loading = false,
  disabled = false,
  className,
}: SearchBarProps) {
  const uid = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const [focused, setFocused] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(-1)

  const isControlled = value !== undefined
  const text = isControlled ? value : internal
  const listId = `${uid}-list`

  const matches = React.useMemo(() => {
    const q = text.trim().toLowerCase()
    const list = q
      ? suggestions.filter(
          (item) =>
            item.toLowerCase().includes(q) && item.toLowerCase() !== q,
        )
      : suggestions
    return list.slice(0, maxSuggestions)
  }, [text, suggestions, maxSuggestions])

  const customDropdownContent =
    renderDropdown && menuOpen && focused
      ? renderDropdown({
          close: () => {
            setMenuOpen(false)
            setActiveIndex(-1)
          },
        })
      : null

  const showMenu =
    menuOpen &&
    focused &&
    (renderDropdown ? Boolean(customDropdownContent) : matches.length > 0)
  const showKbd = Boolean(shortcut) && !focused && !text && !loading

  const setText = (next: string) => {
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }

  const submit = (keyword: string) => {
    onSearch?.(keyword.trim())
    if (clearOnSearch) {
      setText('')
      inputRef.current?.blur()
    }
    setMenuOpen(false)
    setActiveIndex(-1)
  }

  const pick = (suggestion: string) => {
    setText(suggestion)
    submit(suggestion)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (matches.length === 0) return
      event.preventDefault()
      setMenuOpen(true)
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((current) =>
        current === -1
          ? direction === 1
            ? 0
            : matches.length - 1
          : (current + direction + matches.length) % matches.length,
      )
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (showMenu && activeIndex >= 0) {
        pick(matches[activeIndex])
      } else {
        submit(text)
      }
    } else if (event.key === 'Escape') {
      if (showMenu) setMenuOpen(false)
      else if (text) setText('')
      else inputRef.current?.blur()
    }
  }

  React.useEffect(() => {
    if (!enableShortcut || disabled) return
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [enableShortcut, disabled])

  React.useEffect(() => {
    if (!menuOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [menuOpen])

  const suggestionItems = matches.map((suggestion, index) => (
    <li
      key={suggestion}
      id={`${uid}-opt-${index}`}
      role="option"
      aria-selected={index === activeIndex}
      onMouseEnter={() => setActiveIndex(index)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => pick(suggestion)}
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors',
        index === activeIndex ? 'bg-muted' : 'hover:bg-muted/60',
      )}
    >
      <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{highlightMatch(suggestion, text)}</span>
    </li>
  ))

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          'flex h-9 w-full items-center gap-2 rounded-full border bg-background px-3 transition-all',
          disabled ? 'cursor-default opacity-50' : 'cursor-text',
          focused
            ? 'border-primary ring-2 ring-primary/20'
            : 'border-input hover:border-primary/40',
        )}
      >
        <span className="flex shrink-0 items-center justify-center">
          {loading ? (
            <Loader2Icon className="size-4 animate-spin text-primary" />
          ) : (
            <SearchIcon
              className={cn(
                'size-4 transition-colors',
                focused ? 'text-primary' : 'text-muted-foreground',
              )}
            />
          )}
        </span>

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showMenu}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showMenu && activeIndex >= 0
              ? `${uid}-opt-${activeIndex}`
              : undefined
          }
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => {
            setText(event.target.value)
            setMenuOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={() => {
            setFocused(true)
            setMenuOpen(true)
          }}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          className="h-full min-w-0 flex-1 border-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />

        <AnimatePresence initial={false}>
          {text && !disabled && (
            <motion.button
              key="clear-search"
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setText('')
                inputRef.current?.focus()
              }}
              className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.14 }}
              whileTap={{ scale: 0.9 }}
            >
              <XIcon className="size-3" />
            </motion.button>
          )}
        </AnimatePresence>

        {showKbd && (
          <kbd className="hidden shrink-0 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            {shortcut}
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {showMenu &&
          (renderDropdown ? (
            <motion.div
              id={listId}
              className="absolute top-[calc(100%+6px)] left-0 z-50 w-full overflow-hidden rounded-xl border border-border bg-card shadow-lg"
              style={{ transformOrigin: 'top center' }}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onMouseDown={(event) => event.preventDefault()}
            >
              {customDropdownContent}
            </motion.div>
          ) : (
            <motion.ul
              id={listId}
              role="listbox"
              className="absolute top-[calc(100%+6px)] left-0 z-50 w-full list-none rounded-xl border border-border bg-card p-1.5 shadow-lg"
              style={{ transformOrigin: 'top center' }}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {suggestionItems}
            </motion.ul>
          ))}
      </AnimatePresence>
    </div>
  )
}

