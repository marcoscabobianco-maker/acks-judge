import { useState, useMemo } from 'react'
import spellData from '../data/spells.json'

interface Props {
  dark: boolean
}

interface Spell {
  name: string
  magic?: string
  level?: number
  spellType?: string
  range?: string
  duration?: string
  desc: string
}

const allSpells = spellData as Spell[]

export function Spellbook({ dark }: Props) {
  const [search, setSearch] = useState('')
  const [magicFilter, setMagicFilter] = useState<string | null>(null) // 'Arcane' | 'Divine' | null
  const [levelFilter, setLevelFilter] = useState<number | null>(null) // 1-6 | null
  const [selected, setSelected] = useState<Spell | null>(null)

  const toggleMagic = (m: string) => setMagicFilter(prev => prev === m ? null : m)
  const toggleLevel = (l: number) => setLevelFilter(prev => prev === l ? null : l)
  const clearFilters = () => { setMagicFilter(null); setLevelFilter(null) }

  const filtered = useMemo(() => {
    let list = allSpells

    if (magicFilter) list = list.filter(s => s.magic?.includes(magicFilter))
    if (levelFilter) list = list.filter(s => s.level === levelFilter)

    if (search.length >= 2) {
      const q = search.toLowerCase()
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.spellType || '').toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q)
      )
    }

    return list
  }, [search, magicFilter, levelFilter])

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const cardBg = dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'
  const hoverBg = dark ? 'active:bg-[#2a2520]' : 'active:bg-[#fff8ee]'
  const btnActive = 'bg-[#6d28d9] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  // Detail view
  if (selected) {
    const magicColor = selected.magic?.includes('Arcane') ? '#6d28d9' : '#b45309'

    return (
      <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
        <button onClick={() => setSelected(null)}
          className={`mb-4 px-4 py-2 rounded-xl font-bold text-base ${dark ? 'bg-white/10 text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'}`}>
          &larr; Back to list
        </button>

        <h2 className="text-2xl font-bold mb-2">{selected.name}</h2>

        {/* Spell header info */}
        <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-sm font-bold text-white" style={{ backgroundColor: magicColor }}>
              {selected.magic || '?'}
            </span>
            {selected.spellType && (
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${btnInactive}`}>
                {selected.spellType}
              </span>
            )}
          </div>

          <div className="flex gap-3">
            {selected.range && (
              <div className={`flex-1 rounded-xl p-3 ${cardBg}`}>
                <p className={`text-xs font-bold ${muted}`}>RANGE</p>
                <p className="text-lg font-semibold">{selected.range}</p>
              </div>
            )}
            {selected.duration && (
              <div className={`flex-1 rounded-xl p-3 ${cardBg}`}>
                <p className={`text-xs font-bold ${muted}`}>DURATION</p>
                <p className="text-lg font-semibold">{selected.duration}</p>
              </div>
            )}
          </div>
        </div>

        {/* Full description */}
        <div className={`rounded-2xl border-2 ${border} ${bg} p-4`}>
          <p className={`text-sm font-bold mb-2 ${muted}`}>DESCRIPTION</p>
          <div className="text-base leading-relaxed whitespace-pre-line">
            {selected.desc}
          </div>
        </div>
      </div>
    )
  }

  // List view
  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Search */}
      <div className={`flex items-center border rounded-xl px-3 py-3 mb-3 ${dark ? 'bg-white/10 border-white/20' : 'bg-white border-[#c4a882]'}`}>
        <svg className={`w-5 h-5 mr-2 ${muted}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search spells... (fireball, cure, charm...)"
          className={`flex-1 bg-transparent outline-none text-lg ${dark ? 'text-gray-100 placeholder-gray-500' : 'text-[#2c2416] placeholder-[#6b5d4d]'}`}
        />
        {search && (
          <button onClick={() => setSearch('')} className="ml-2 p-1">
            <svg className={`w-5 h-5 ${muted}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Magic type filter */}
      <div className="flex gap-2 mb-2">
        <button onClick={() => toggleMagic('Arcane')}
          className={`flex-1 py-2 rounded-xl font-bold text-base ${magicFilter === 'Arcane' ? 'bg-[#6d28d9] text-white' : btnInactive}`}>
          Arcane
        </button>
        <button onClick={() => toggleMagic('Divine')}
          className={`flex-1 py-2 rounded-xl font-bold text-base ${magicFilter === 'Divine' ? 'bg-[#b45309] text-white' : btnInactive}`}>
          Divine
        </button>
        {(magicFilter || levelFilter) && (
          <button onClick={clearFilters}
            className={`px-3 py-2 rounded-xl font-bold text-sm ${btnInactive}`}>
            Clear
          </button>
        )}
      </div>

      {/* Level filter */}
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5, 6].map(l => (
          <button key={l} onClick={() => toggleLevel(l)}
            className={`flex-1 py-2 rounded-xl font-bold text-base ${levelFilter === l ? btnActive : btnInactive}`}>
            L{l}
          </button>
        ))}
      </div>

      <p className={`text-sm mb-3 ${muted}`}>{filtered.length} spells</p>

      {/* Spell list */}
      <div className="space-y-1">
        {filtered.map((spell, idx) => {
          const isArcane = spell.magic?.includes('Arcane')
          const isDivine = spell.magic?.includes('Divine')
          return (
            <button key={idx} onClick={() => setSelected(spell)}
              className={`w-full text-left px-4 py-3 rounded-xl border ${border} ${bg} ${hoverBg} flex items-center justify-between`}>
              <div className="flex-1 min-w-0">
                <span className="text-lg font-semibold">{spell.name}</span>
                {spell.spellType && (
                  <span className={`text-sm ml-2 ${muted}`}>{spell.spellType}</span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                {isArcane && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">A{spell.level}</span>}
                {isDivine && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">D{spell.level}</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
