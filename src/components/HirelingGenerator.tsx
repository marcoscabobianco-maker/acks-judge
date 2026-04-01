import { useState } from 'react'

interface Props {
  dark: boolean
}

function roll(sides: number) { return Math.floor(Math.random() * sides) + 1 }
function rollDice(expr: string): number {
  const m = expr.match(/(\d+)d(\d+)([+-]\d+)?/)
  if (!m) return parseInt(expr) || 0
  let total = 0
  for (let i = 0; i < parseInt(m[1]); i++) total += roll(parseInt(m[2]))
  if (m[3]) total += parseInt(m[3])
  return Math.max(0, total)
}

type MarketClass = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'

// Rarity levels
type Rarity = 'Ubiquitous' | 'Common' | 'Uncommon' | 'Rare' | 'Very Rare' | 'Extremely Rare' | 'Legendary'

const CLASS_RARITY: Record<string, Rarity> = {
  'Fighter': 'Ubiquitous',
  'Explorer': 'Ubiquitous',
  'Crusader': 'Common',
  'Mage': 'Common',
  'Thief': 'Common',
  'Venturer': 'Common',
  'Assassin': 'Uncommon',
  'Bard': 'Uncommon',
  'Bladedancer': 'Uncommon',
  'Priestess': 'Uncommon',
  'Barbarian': 'Rare',
  'Shaman': 'Rare',
  'Warlock': 'Rare',
  'Dwarven Vaultguard': 'Uncommon',
  'Dwarven Craftpriest': 'Rare',
  'Elven Spellsword': 'Uncommon',
  'Elven Nightblade': 'Rare',
  'Nobiran Wonderworker': 'Very Rare',
  'Zaharan Ruinguard': 'Very Rare',
}

const CLASSES = Object.keys(CLASS_RARITY)

// Availability dice by rarity and market class
// Format: dice expression or "X%" for percentage chance of 1
const AVAILABILITY: Record<Rarity, Record<MarketClass, string>> = {
  'Ubiquitous':     { I: '2d8', II: '1d4', III: '1d1', IV: '50%', V: '20%', VI: '7%' },
  'Common':         { I: '2d4', II: '1d3', III: '50%', IV: '25%', V: '10%', VI: '4%' },
  'Uncommon':       { I: '1d3', II: '60%', III: '25%', IV: '12%', V: '5%', VI: '2%' },
  'Rare':           { I: '1d2', II: '35%', III: '15%', IV: '7%', V: '3%', VI: '1%' },
  'Very Rare':      { I: '65%', II: '15%', III: '7%', IV: '3%', V: '1%', VI: '0%' },
  'Extremely Rare': { I: '35%', II: '7%', III: '3%', IV: '1%', V: '0%', VI: '0%' },
  'Legendary':      { I: '15%', II: '3%', III: '1%', IV: '0%', V: '0%', VI: '0%' },
}

// Wages by level
const WAGES: Record<number, string> = {
  0: '12gp/month', 1: '25gp/month', 2: '50gp/month', 3: '100gp/month',
  4: '200gp/month', 5: '400gp/month', 6: '800gp/month',
  7: '1,600gp/month', 8: '3,000gp/month',
}

// Increase rarity by N steps (for higher level requests)
const RARITY_ORDER: Rarity[] = ['Ubiquitous', 'Common', 'Uncommon', 'Rare', 'Very Rare', 'Extremely Rare', 'Legendary']

function increaseRarity(base: Rarity, steps: number): Rarity {
  const idx = RARITY_ORDER.indexOf(base)
  return RARITY_ORDER[Math.min(idx + steps, RARITY_ORDER.length - 1)]
}

function rollAvailability(expr: string): number {
  if (expr === '0%') return 0
  if (expr.includes('%')) {
    const pct = parseInt(expr)
    return roll(100) <= pct ? 1 : 0
  }
  if (expr === '1d1') return 1
  return rollDice(expr)
}

interface HireResult {
  className: string
  level: number
  baseRarity: Rarity
  effectiveRarity: Rarity
  marketClass: MarketClass
  available: number
  availExpr: string
  wage: string
  reactionRoll?: number
  reactionResult?: string
  loyaltyBase?: number
}

export function HirelingGenerator({ dark }: Props) {
  const [marketClass, setMarketClass] = useState<MarketClass>('III')
  const [selectedClass, setSelectedClass] = useState('Fighter')
  const [desiredLevel, setDesiredLevel] = useState(1)
  const [chaMod, setChaMod] = useState(0)
  const [results, setResults] = useState<HireResult[]>([])

  const searchForHirelings = () => {
    const baseRarity = CLASS_RARITY[selectedClass] || 'Common'
    const levelSteps = Math.max(0, desiredLevel - 1)
    const effectiveRarity = increaseRarity(baseRarity, levelSteps)
    const availEntry = AVAILABILITY[effectiveRarity]?.[marketClass] || '0%'
    const available = rollAvailability(availEntry)
    const wage = WAGES[desiredLevel] || `${Math.pow(2, desiredLevel) * 25}gp/month`

    const result: HireResult = {
      className: selectedClass,
      level: desiredLevel,
      baseRarity,
      effectiveRarity,
      marketClass,
      available,
      availExpr: availEntry,
      wage,
    }

    setResults(prev => [result, ...prev].slice(0, 20))
  }

  const rollReaction = (idx: number) => {
    const r = roll(6) + roll(6) + chaMod
    let result = ''
    if (r <= 2) result = 'Refuse and slander'
    else if (r <= 5) result = 'Refuse'
    else if (r <= 8) result = 'Try again later'
    else if (r <= 11) result = 'Accept'
    else result = 'Accept with enthusiasm (+1 loyalty)'

    setResults(prev => prev.map((h, i) =>
      i === idx ? { ...h, reactionRoll: r, reactionResult: result } : h
    ))
  }

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnActive = 'bg-[#7c3aed] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Market Class */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>MARKET CLASS</label>
      <div className="flex gap-2 mb-4">
        {(['I', 'II', 'III', 'IV', 'V', 'VI'] as MarketClass[]).map(mc => (
          <button key={mc} onClick={() => setMarketClass(mc)}
            className={`flex-1 py-3 rounded-xl font-bold text-lg ${marketClass === mc ? btnActive : btnInactive}`}>
            {mc}
          </button>
        ))}
      </div>

      {/* Class selector */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>CLASS</label>
      <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
        className={`w-full py-3 px-4 rounded-xl text-lg font-semibold mb-4 border-2 ${border} ${bg} ${text}`}>
        {CLASSES.map(c => (
          <option key={c} value={c}>{c} ({CLASS_RARITY[c]})</option>
        ))}
      </select>

      {/* Level */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>DESIRED LEVEL</label>
      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5, 6].map(l => (
          <button key={l} onClick={() => setDesiredLevel(l)}
            className={`flex-1 py-3 rounded-xl font-bold text-lg ${desiredLevel === l ? btnActive : btnInactive}`}>
            {l}
          </button>
        ))}
      </div>

      {/* CHA mod for reaction */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>EMPLOYER CHA MOD</label>
      <div className="flex gap-1 mb-5">
        {[-3, -2, -1, 0, 1, 2, 3].map(m => (
          <button key={m} onClick={() => setChaMod(m)}
            className={`flex-1 py-2 rounded-lg font-bold text-sm ${chaMod === m ? btnActive : btnInactive}`}>
            {m >= 0 ? `+${m}` : m}
          </button>
        ))}
      </div>

      {/* Search button */}
      <button onClick={searchForHirelings}
        className="w-full py-4 rounded-2xl bg-[#7c3aed] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg mb-6">
        SEARCH FOR HIRELINGS
      </button>

      {/* Results */}
      {results.map((h, i) => (
        <div key={i} className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-xl font-bold">{h.className} Level {h.level}</p>
              <p className={`text-sm ${muted}`}>
                Market {h.marketClass} | {h.effectiveRarity} ({h.availExpr})
              </p>
            </div>
            <p className={`text-sm ${muted}`}>{h.wage}</p>
          </div>

          {/* Availability result */}
          {h.available === 0 ? (
            <div className={`rounded-xl p-3 mb-3 ${dark ? 'bg-red-900/20' : 'bg-red-50'}`}>
              <p className="text-xl font-bold text-red-600">NONE AVAILABLE</p>
              <p className={`text-sm ${muted}`}>No {h.className}s of level {h.level} found in this market. Try a larger market or wait 1 month.</p>
            </div>
          ) : (
            <div className={`rounded-xl p-3 mb-3 ${dark ? 'bg-green-900/20' : 'bg-green-50'}`}>
              <p className="text-xl font-bold text-green-700">
                {h.available} AVAILABLE
              </p>
            </div>
          )}

          {/* Reaction roll button */}
          {h.available > 0 && !h.reactionResult && (
            <button onClick={() => rollReaction(i)}
              className="w-full py-3 rounded-xl bg-[#b45309] text-white font-bold text-lg active:scale-95 transition-transform">
              ROLL HIRING REACTION (2d6{chaMod >= 0 ? '+' : ''}{chaMod})
            </button>
          )}

          {h.reactionResult && (
            <div className={`rounded-xl p-3 ${bg} border ${border}`}>
              <p className={`text-sm font-bold ${muted}`}>HIRING REACTION</p>
              <p className="text-xl font-bold mt-1">
                {h.reactionRoll}: {h.reactionResult}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
