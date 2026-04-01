import type { Group } from '../types'

interface Props {
  groups: Group[]
  activeGroup: string
  onSelect: (id: string) => void
  dark?: boolean
}

export function GroupTabs({ groups, activeGroup, onSelect, dark }: Props) {
  return (
    <div className="flex overflow-x-auto scroll-touch gap-1 px-1 py-2 no-scrollbar">
      {groups.map(g => {
        const isActive = activeGroup === g.id
        return (
          <button
            key={g.id}
            onClick={() => onSelect(g.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap
              ${isActive
                ? 'text-white shadow-md'
                : dark
                  ? 'text-gray-400 bg-white/10 hover:bg-white/15'
                  : 'text-[var(--color-ink-light)] bg-[var(--color-highlight)] hover:bg-[var(--color-border)]'
              }`}
            style={isActive ? { backgroundColor: g.color } : undefined}
          >
            {g.name}
          </button>
        )
      })}
    </div>
  )
}
