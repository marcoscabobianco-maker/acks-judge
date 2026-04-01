import { useState, useMemo } from 'react'
import itemData from '../data/magic_items.json'

interface Props {
  dark: boolean
}

interface MagicItem {
  name: string
  category: string
  desc: string
  value?: string
  xpValue?: string
}

const allItems = itemData as MagicItem[]
const CATEGORIES = ['All', 'Potion', 'Ring', 'Scroll', 'Rod/Staff/Wand', 'Weapon', 'Armor/Weapon', 'Miscellaneous'] as const

export function MagicItemBrowser({ dark }: Props) {
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<string | null>(null)
  const [selected, setSelected] = useState<MagicItem | null>(null)

  const toggleCat = (c: string) => setCatFilter(prev => prev === c ? null : c)

  const filtered = useMemo(() => {
    let list = allItems
    if (catFilter) list = list.filter(i => i.category === catFilter)
    if (search.length >= 2) {
      const q = search.toLowerCase()
      list = list.filter(i => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q))
    }
    return list
  }, [search, catFilter])

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const cardBg = dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'
  const hoverBg = dark ? 'active:bg-[#2a2520]' : 'active:bg-[#fff8ee]'
  const btnActive = 'bg-[#7c3aed] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  const catColors: Record<string, string> = {
    'Potion': '#15803d', 'Ring': '#b45309', 'Scroll': '#0369a1',
    'Rod/Staff/Wand': '#6d28d9', 'Weapon': '#b91c1c', 'Armor/Weapon': '#92400e',
    'Miscellaneous': '#475569',
  }

  // Detail view
  if (selected) {
    const color = catColors[selected.category] || '#7c3aed'
    return (
      <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
        <button onClick={() => setSelected(null)}
          className={`mb-4 px-4 py-2 rounded-xl font-bold text-base ${btnInactive}`}>
          &larr; Back to list
        </button>

        <h2 className="text-2xl font-bold mb-2">{selected.name}</h2>

        <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-sm font-bold text-white" style={{ backgroundColor: color }}>
              {selected.category}
            </span>
            {selected.value && (
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${btnInactive}`}>
                Value: {selected.value}
              </span>
            )}
          </div>

          {/* Pricing reference */}
          <div className={`rounded-xl p-3 mb-3 ${cardBg}`}>
            <p className={`text-sm font-bold ${muted}`}>PRICING REFERENCE</p>
            <p className="text-base mt-1">Buy/Sell price = 2x base crafting cost</p>
            <p className="text-base">Selling to NPC = 1x base cost (identified)</p>
            <p className={`text-sm mt-1 ${muted}`}>Unidentified items sell at 50% of base cost</p>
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
          placeholder="Search magic items..."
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

      {/* Category filters */}
      <div className="flex flex-wrap gap-1 mb-3">
        {CATEGORIES.filter(c => c !== 'All').map(cat => (
          <button key={cat} onClick={() => toggleCat(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-bold transition-colors ${catFilter === cat ? 'text-white' : btnInactive}`}
            style={catFilter === cat ? { backgroundColor: catColors[cat] || '#7c3aed' } : undefined}>
            {cat}
          </button>
        ))}
        {catFilter && (
          <button onClick={() => setCatFilter(null)}
            className={`px-3 py-1.5 rounded-full text-sm font-bold ${btnInactive}`}>
            Clear
          </button>
        )}
      </div>

      <p className={`text-sm mb-3 ${muted}`}>{filtered.length} items</p>

      {/* Item list */}
      <div className="space-y-1">
        {filtered.map((item, idx) => (
          <button key={idx} onClick={() => setSelected(item)}
            className={`w-full text-left px-4 py-3 rounded-xl border ${border} ${bg} ${hoverBg} flex items-center justify-between`}>
            <div className="flex-1 min-w-0">
              <span className="text-lg font-semibold">{item.name}</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full font-bold text-white flex-shrink-0 ml-2"
              style={{ backgroundColor: catColors[item.category] || '#7c3aed' }}>
              {item.category}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
