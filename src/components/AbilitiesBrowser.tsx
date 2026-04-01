import { useState, useMemo } from 'react'
import data from '../data/abilities.json'

interface Props {
  dark: boolean
}

interface Proficiency {
  name: string
  general: boolean
  desc: string
  classes: string[]
}

interface ClassPowers {
  combat: string
  startingPowers: string
  additionalPowers: string
  profList: string[]
}

const profs = data.proficiencies as Proficiency[]
const classPowers = data.classPowers as Record<string, ClassPowers>
const CLASS_NAMES = Object.keys(classPowers)

type Tab = 'proficiencies' | 'classes'

export function AbilitiesBrowser({ dark }: Props) {
  const [tab, setTab] = useState<Tab>('proficiencies')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string | null>(null) // 'General' | 'Class'
  const [classFilter, setClassFilter] = useState<string | null>(null)
  const [selected, setSelected] = useState<Proficiency | null>(null)
  const [selectedClass, setSelectedClass] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let list = profs
    if (typeFilter === 'General') list = list.filter(p => p.general)
    if (typeFilter === 'Class') list = list.filter(p => !p.general)
    if (classFilter) list = list.filter(p => p.classes.includes(classFilter))
    if (search.length >= 2) {
      const q = search.toLowerCase()
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
    }
    return list
  }, [search, typeFilter, classFilter])

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const cardBg = dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'
  const hoverBg = dark ? 'active:bg-[#2a2520]' : 'active:bg-[#fff8ee]'
  const btnActive = 'bg-[#059669] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  // Proficiency detail
  if (selected) {
    return (
      <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
        <button onClick={() => setSelected(null)} className={`mb-4 px-4 py-2 rounded-xl font-bold text-base ${btnInactive}`}>
          &larr; Back
        </button>
        <h2 className="text-2xl font-bold mb-2">{selected.name}</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${selected.general ? 'bg-green-600 text-white' : 'bg-purple-600 text-white'}`}>
            {selected.general ? 'General' : 'Class Proficiency'}
          </span>
          {selected.classes.filter(c => c !== 'General').map(c => (
            <span key={c} className={`px-2 py-1 rounded-full text-xs font-bold ${btnInactive}`}>{c}</span>
          ))}
        </div>
        <div className={`rounded-2xl border-2 ${border} ${bg} p-4`}>
          <div className="text-base leading-relaxed whitespace-pre-line">{selected.desc}</div>
        </div>
      </div>
    )
  }

  // Class detail
  if (selectedClass) {
    const cp = classPowers[selectedClass]
    return (
      <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
        <button onClick={() => setSelectedClass(null)} className={`mb-4 px-4 py-2 rounded-xl font-bold text-base ${btnInactive}`}>
          &larr; Back
        </button>
        <h2 className="text-2xl font-bold mb-4">{selectedClass}</h2>

        {cp.combat && (
          <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
            <p className={`text-sm font-bold mb-2 ${muted}`}>COMBAT CHARACTERISTICS</p>
            <div className="text-base leading-relaxed whitespace-pre-line">{cp.combat}</div>
          </div>
        )}
        {cp.startingPowers && (
          <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
            <p className={`text-sm font-bold mb-2 ${muted}`}>STARTING CLASS POWERS</p>
            <div className="text-base leading-relaxed whitespace-pre-line">{cp.startingPowers}</div>
          </div>
        )}
        {cp.additionalPowers && (
          <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
            <p className={`text-sm font-bold mb-2 ${muted}`}>ADDITIONAL CLASS POWERS</p>
            <div className="text-base leading-relaxed whitespace-pre-line">{cp.additionalPowers}</div>
          </div>
        )}
        {cp.profList.length > 0 && (
          <div className={`rounded-2xl border-2 ${border} ${bg} p-4`}>
            <p className={`text-sm font-bold mb-2 ${muted}`}>CLASS PROFICIENCY LIST</p>
            <div className="flex flex-wrap gap-2">
              {cp.profList.map((p, i) => (
                <button key={i} onClick={() => {
                  const found = profs.find(pr => pr.name.toLowerCase() === p.toLowerCase() || pr.name.toLowerCase().startsWith(p.toLowerCase().slice(0, 8)))
                  if (found) { setSelectedClass(null); setSelected(found) }
                }} className={`px-3 py-2 rounded-xl text-base font-semibold ${hoverBg} border ${border} ${bg}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Tab toggle */}
      <div className="flex gap-2 mb-3">
        <button onClick={() => setTab('proficiencies')}
          className={`flex-1 py-3 rounded-xl font-bold text-base ${tab === 'proficiencies' ? btnActive : btnInactive}`}>
          Proficiencies ({profs.length})
        </button>
        <button onClick={() => setTab('classes')}
          className={`flex-1 py-3 rounded-xl font-bold text-base ${tab === 'classes' ? btnActive : btnInactive}`}>
          Class Powers ({CLASS_NAMES.length})
        </button>
      </div>

      {tab === 'proficiencies' && (
        <>
          {/* Search */}
          <div className={`flex items-center border rounded-xl px-3 py-3 mb-3 ${dark ? 'bg-white/10 border-white/20' : 'bg-white border-[#c4a882]'}`}>
            <svg className={`w-5 h-5 mr-2 ${muted}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search proficiencies..."
              className={`flex-1 bg-transparent outline-none text-lg ${dark ? 'text-gray-100 placeholder-gray-500' : 'text-[#2c2416] placeholder-[#6b5d4d]'}`}
            />
            {search && <button onClick={() => setSearch('')} className="ml-2 p-1"><svg className={`w-5 h-5 ${muted}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>}
          </div>

          {/* Type filter */}
          <div className="flex gap-2 mb-2">
            <button onClick={() => setTypeFilter(typeFilter === 'General' ? null : 'General')}
              className={`flex-1 py-2 rounded-xl font-bold text-sm ${typeFilter === 'General' ? 'bg-green-600 text-white' : btnInactive}`}>
              General ({profs.filter(p => p.general).length})
            </button>
            <button onClick={() => setTypeFilter(typeFilter === 'Class' ? null : 'Class')}
              className={`flex-1 py-2 rounded-xl font-bold text-sm ${typeFilter === 'Class' ? 'bg-purple-600 text-white' : btnInactive}`}>
              Class-only ({profs.filter(p => !p.general).length})
            </button>
            {(typeFilter || classFilter) && (
              <button onClick={() => { setTypeFilter(null); setClassFilter(null) }}
                className={`px-3 py-2 rounded-xl font-bold text-sm ${btnInactive}`}>Clear</button>
            )}
          </div>

          {/* Class filter */}
          <div className="flex flex-wrap gap-1 mb-3">
            {CLASS_NAMES.map(c => (
              <button key={c} onClick={() => setClassFilter(classFilter === c ? null : c)}
                className={`px-2 py-1 rounded-lg text-xs font-bold ${classFilter === c ? btnActive : btnInactive}`}>
                {c.replace('Dwarven ', 'Dw. ').replace('Elven ', 'El. ').replace('Nobiran ', 'Nob. ').replace('Zaharan ', 'Zah. ')}
              </button>
            ))}
          </div>

          <p className={`text-sm mb-2 ${muted}`}>{filtered.length} proficiencies</p>

          <div className="space-y-1">
            {filtered.map((p, i) => (
              <button key={i} onClick={() => setSelected(p)}
                className={`w-full text-left px-4 py-3 rounded-xl border ${border} ${bg} ${hoverBg} flex items-center justify-between`}>
                <span className="text-lg font-semibold">{p.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${p.general ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}>
                  {p.general ? 'G' : 'C'}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'classes' && (
        <div className="space-y-2">
          {CLASS_NAMES.map(c => (
            <button key={c} onClick={() => setSelectedClass(c)}
              className={`w-full text-left px-4 py-4 rounded-xl border ${border} ${bg} ${hoverBg}`}>
              <span className="text-xl font-bold">{c}</span>
              <span className={`block text-sm ${muted}`}>
                {classPowers[c].profList.length} proficiencies
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
