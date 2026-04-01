import type { Section, Group } from '../types'
import { TableCard } from './TableCard'

interface Props {
  sections: Section[]
  groups: Group[]
  activeGroup: string
  dark?: boolean
}

export function SectionList({ sections, groups, activeGroup, dark }: Props) {
  const filtered = sections.filter(s => s.group === activeGroup)
  const groupColor = groups.find(g => g.id === activeGroup)?.color || '#8b4513'

  if (filtered.length === 0) {
    return (
      <div className={`text-center py-12 ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>
        No tables in this section yet.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {filtered.map(section => (
        <div key={section.id}>
          <div className="mb-2 px-1">
            <h2 className={`text-base font-bold ${dark ? 'text-[#e8e0d4]' : 'text-[var(--color-ink)]'}`}>
              {section.name}
            </h2>
            {section.subtitle && (
              <p className={`text-xs ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'}`}>{section.subtitle}</p>
            )}
          </div>
          {section.tables.map(table => (
            <TableCard key={table.id} table={table} accentColor={groupColor} dark={dark} />
          ))}
        </div>
      ))}
    </div>
  )
}
