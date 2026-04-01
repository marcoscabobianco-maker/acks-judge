import { useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import type { Section, Table } from '../types'

interface SearchableItem {
  sectionId: string
  sectionName: string
  group: string
  table: Table
}

export function useSearch(sections: Section[]) {
  const [query, setQuery] = useState('')

  const { fuse, items } = useMemo(() => {
    const items: SearchableItem[] = []
    for (const section of sections) {
      for (const table of section.tables) {
        items.push({
          sectionId: section.id,
          sectionName: section.name,
          group: section.group,
          table,
        })
      }
    }

    const fuse = new Fuse(items, {
      keys: [
        { name: 'table.name', weight: 3 },
        { name: 'sectionName', weight: 2 },
        { name: 'table.header', weight: 1.5 },
        { name: 'table.rows', weight: 0.5 },
      ],
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2,
    })

    return { fuse, items }
  }, [sections])

  const results = useMemo(() => {
    if (!query || query.length < 2) return null
    return fuse.search(query, { limit: 20 }).map(r => r.item)
  }, [fuse, query])

  return { query, setQuery, results, totalItems: items.length }
}
