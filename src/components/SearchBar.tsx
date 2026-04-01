interface Props {
  query: string
  onChange: (q: string) => void
  resultCount?: number | null
  dark?: boolean
}

export function SearchBar({ query, onChange, resultCount, dark }: Props) {
  return (
    <div className="relative">
      <div className={`flex items-center border rounded-lg px-3 py-2 shadow-sm ${dark ? 'bg-white/10 border-white/20' : 'bg-white border-[var(--color-border)]'}`}>
        <svg className={`w-5 h-5 mr-2 flex-shrink-0 ${dark ? 'text-gray-400' : 'text-[var(--color-ink-light)]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => onChange(e.target.value)}
          placeholder="Search tables... (attack throw, terrain, saves...)"
          className={`flex-1 bg-transparent outline-none text-sm ${dark ? 'text-gray-100 placeholder-gray-500' : 'text-[var(--color-ink)] placeholder-[var(--color-ink-light)]'}`}
        />
        {query && (
          <button
            onClick={() => onChange('')}
            className="ml-2 p-1 rounded-full hover:bg-white/10"
          >
            <svg className={`w-4 h-4 ${dark ? 'text-gray-400' : 'text-[var(--color-ink-light)]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      {resultCount !== null && resultCount !== undefined && query.length >= 2 && (
        <div className={`absolute right-3 top-full mt-1 text-xs ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>
          {resultCount} results
        </div>
      )}
    </div>
  )
}
