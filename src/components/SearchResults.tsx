import type { Table } from '../types'
import { TableCard } from './TableCard'

interface SearchItem {
  sectionId: string
  sectionName: string
  group: string
  table: Table
}

interface Props {
  results: SearchItem[]
  dark?: boolean
}

export function SearchResults({ results, dark }: Props) {
  if (results.length === 0) {
    return (
      <div className={`text-center py-12 ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>
        No results found. Try different keywords.
      </div>
    )
  }

  return (
    <div>
      <div className={`text-xs mb-3 px-1 ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>
        {results.length} result{results.length !== 1 ? 's' : ''}
      </div>
      {results.map(item => (
        <div key={item.table.id} className="mb-1">
          <div className={`text-xs px-1 mb-0.5 ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>
            {item.sectionName}
          </div>
          <TableCard table={item.table} defaultOpen accentColor="#6b5d4d" dark={dark} />
        </div>
      ))}
    </div>
  )
}
