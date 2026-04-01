interface Props {
  onNavigate: (screen: string) => void
  dark: boolean
}

const tools = [
  { id: 'weather', label: 'Weather', desc: 'Generate climate', color: '#15803d', icon: '🌦️' },
  { id: 'encounter', label: 'Encounter', desc: 'Roll encounters', color: '#b91c1c', icon: '🐉' },
  { id: 'treasure', label: 'Treasure', desc: 'Hoards, gems, art', color: '#b45309', icon: '💎' },
  { id: 'bestiary', label: 'Bestiary', desc: '370+ monsters', color: '#92400e', icon: '📕' },
  { id: 'mortalwounds', label: 'Mortal Wounds', desc: 'Death & injury', color: '#991b1b', icon: '💀' },
  { id: 'spellbook', label: 'Spellbook', desc: '316 spells', color: '#6d28d9', icon: '✨' },
  { id: 'magicitems', label: 'Magic Items', desc: '170 items', color: '#7c3aed', icon: '🏺' },
  { id: 'abilities', label: 'Abilities', desc: '116 profs, 18 classes', color: '#059669', icon: '📋' },
  { id: 'hirelings', label: 'Hirelings', desc: 'Find & hire NPCs', color: '#0d9488', icon: '🧑‍🤝‍🧑' },
  { id: 'reaction', label: 'Reaction', desc: 'Modifier calc', color: '#6366f1', icon: '🤝' },
  { id: 'turnundead', label: 'Turn Undead', desc: 'Cleric vs undead', color: '#d97706', icon: '☀️' },
  { id: 'combat', label: 'Combat Ref', desc: 'Saves & actions', color: '#0369a1', icon: '⚔️' },
  { id: 'search', label: 'All Tables', desc: 'Search & browse', color: '#475569', icon: '📖' },
]

export function HomeScreen({ onNavigate, dark }: Props) {
  return (
    <div className="flex-1 overflow-y-auto scroll-touch px-4 py-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full max-w-4xl mx-auto">
        {tools.map(t => (
          <button
            key={t.id}
            onClick={() => onNavigate(t.id)}
            className={`flex flex-col items-center justify-center rounded-2xl p-4 min-h-[100px] active:scale-95 transition-transform shadow-lg ${dark ? 'shadow-black/30' : 'shadow-black/10'}`}
            style={{ backgroundColor: t.color }}
          >
            <span className="text-3xl mb-1">{t.icon}</span>
            <span className="text-white font-bold text-lg leading-tight">{t.label}</span>
            <span className="text-white/70 text-xs mt-0.5">{t.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
