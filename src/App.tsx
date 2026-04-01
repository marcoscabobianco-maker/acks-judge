import { useState, useEffect } from 'react'
import './App.css'
import appData from './data/tables.json'
import type { AppData } from './types'
import { useSearch } from './hooks/useSearch'
import { useDice } from './hooks/useDice'
import { HomeScreen } from './components/HomeScreen'
import { WeatherGenerator } from './components/WeatherGenerator'
import { EncounterGenerator } from './components/EncounterGenerator'
import { CombatReference } from './components/CombatReference'
import { TreasureGenerator } from './components/TreasureGenerator'
import { Bestiary } from './components/Bestiary'
import { MortalWounds } from './components/MortalWounds'
import { HirelingGenerator } from './components/HirelingGenerator'
import { Spellbook } from './components/Spellbook'
import { MagicItemBrowser } from './components/MagicItemBrowser'
import { ReactionCalc } from './components/ReactionCalc'
import { TurnUndead } from './components/TurnUndead'
import { AbilitiesBrowser } from './components/AbilitiesBrowser'
import { SearchBar } from './components/SearchBar'
import { GroupTabs } from './components/GroupTabs'
import { SectionList } from './components/SectionList'
import { SearchResults } from './components/SearchResults'
import { DiceRoller } from './components/DiceRoller'

const data = appData as AppData

type Screen = 'home' | 'weather' | 'encounter' | 'treasure' | 'combat' | 'bestiary' | 'mortalwounds' | 'hirelings' | 'spellbook' | 'magicitems' | 'reaction' | 'turnundead' | 'abilities' | 'search'

const screenTitles: Record<Screen, string> = {
  home: 'ACKS II Judge',
  weather: 'Weather Generator',
  encounter: 'Encounter Generator',
  treasure: 'Treasure & Magic Items',
  combat: 'Combat Reference',
  bestiary: 'Bestiary',
  mortalwounds: 'Mortal Wounds',
  hirelings: 'Hireling Search',
  spellbook: 'Spellbook (316)',
  magicitems: 'Magic Items (170)',
  reaction: 'Reaction Calculator',
  turnundead: 'Turn Undead',
  abilities: 'Abilities & Proficiencies',
  search: 'All Tables',
}

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [activeGroup, setActiveGroup] = useState('combat')
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('acks-dark')
    if (saved !== null) return saved === 'true'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  const { query, setQuery, results } = useSearch(data.sections)
  const dice = useDice()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('acks-dark', String(dark))
  }, [dark])

  const isSearching = query.length >= 2
  const isHome = screen === 'home'
  const headerBg = dark ? 'bg-[#0f0d0a]' : 'bg-[#4a2810]'
  const headerText = 'text-[#f5f0e8]'

  return (
    <div className={`flex flex-col h-[100dvh] ${dark ? 'bg-[#1a1714] text-[#e8e0d4]' : 'bg-[#f5f0e8] text-[#2c2416]'}`}>
      {/* Header */}
      <header className={`flex-shrink-0 px-4 pt-2 pb-2 safe-top ${headerBg} ${headerText}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!isHome && (
              <button onClick={() => { setScreen('home'); setQuery('') }}
                className="p-2 -ml-2 rounded-lg active:bg-white/10">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <h1 className="text-lg font-bold">{screenTitles[screen]}</h1>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setDark(!dark)}
              className="p-2.5 rounded-lg bg-white/10 active:bg-white/20" title={dark ? 'Light mode' : 'Dark mode'}>
              {dark ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <button onClick={dice.toggle}
              className="p-2.5 rounded-lg bg-white/10 active:bg-white/20" title="Dice Roller">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search bar only in search mode */}
        {screen === 'search' && (
          <>
            <div className="mt-2 mb-1">
              <SearchBar query={query} onChange={setQuery} resultCount={results?.length ?? null} dark={dark} />
            </div>
            {!isSearching && (
              <GroupTabs groups={data.groups} activeGroup={activeGroup} onSelect={setActiveGroup} dark={dark} />
            )}
          </>
        )}
      </header>

      {/* Content */}
      {screen === 'home' && <HomeScreen onNavigate={(s) => setScreen(s as Screen)} dark={dark} />}
      {screen === 'weather' && <WeatherGenerator dark={dark} />}
      {screen === 'encounter' && <EncounterGenerator dark={dark} />}
      {screen === 'treasure' && <TreasureGenerator dark={dark} />}
      {screen === 'combat' && <CombatReference dark={dark} />}
      {screen === 'bestiary' && <Bestiary dark={dark} />}
      {screen === 'mortalwounds' && <MortalWounds dark={dark} />}
      {screen === 'hirelings' && <HirelingGenerator dark={dark} />}
      {screen === 'spellbook' && <Spellbook dark={dark} />}
      {screen === 'magicitems' && <MagicItemBrowser dark={dark} />}
      {screen === 'reaction' && <ReactionCalc dark={dark} />}
      {screen === 'turnundead' && <TurnUndead dark={dark} />}
      {screen === 'abilities' && <AbilitiesBrowser dark={dark} />}
      {screen === 'search' && (
        <main className="flex-1 overflow-y-auto scroll-touch px-3 py-3">
          {isSearching && results ? (
            <SearchResults results={results} dark={dark} />
          ) : (
            <SectionList sections={data.sections} groups={data.groups} activeGroup={activeGroup} dark={dark} />
          )}
        </main>
      )}

      {/* Dice Roller Overlay */}
      <DiceRoller isOpen={dice.isOpen} onClose={dice.toggle} onRoll={dice.roll} history={dice.history} onClear={dice.clearHistory} />
    </div>
  )
}

export default App
