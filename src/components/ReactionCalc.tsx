import { useState } from 'react'

interface Props {
  dark: boolean
}

interface Modifier {
  id: string
  label: string
  value: number
  category: string
}

const MODIFIERS: Modifier[] = [
  // CHA modifier
  { id: 'cha-3', label: 'CHA -3', value: -3, category: 'Ability' },
  { id: 'cha-2', label: 'CHA -2', value: -2, category: 'Ability' },
  { id: 'cha-1', label: 'CHA -1', value: -1, category: 'Ability' },
  { id: 'cha+1', label: 'CHA +1', value: 1, category: 'Ability' },
  { id: 'cha+2', label: 'CHA +2', value: 2, category: 'Ability' },
  { id: 'cha+3', label: 'CHA +3', value: 3, category: 'Ability' },

  // Proficiencies (Diplomacy & Intimidation are +1 each, mutually exclusive)
  { id: 'diplomacy', label: 'Diplomacy (+1)', value: 1, category: 'Proficiency' },
  { id: 'intimidation', label: 'Intimidation (+1, max 5HD)', value: 1, category: 'Proficiency' },
  { id: 'mystic-aura', label: 'Mystic Aura', value: 1, category: 'Proficiency' },
  { id: 'seduction', label: 'Seduction', value: 1, category: 'Proficiency' },
  { id: 'bribery', label: 'Bribery (proficient)', value: 1, category: 'Proficiency' },

  // Situational
  { id: 'outnumber32', label: 'Outnumber 3:2', value: 1, category: 'Situation' },
  { id: 'outnumber21', label: 'Outnumber 2:1', value: 2, category: 'Situation' },
  { id: 'outnumber31', label: 'Outnumber 3:1', value: 3, category: 'Situation' },
  { id: 'outnumbered', label: 'Outnumbered', value: -1, category: 'Situation' },
  { id: 'outnumbered2', label: 'Outnumbered 2:1', value: -2, category: 'Situation' },

  // Context
  { id: 'has-magic', label: 'Has visible magic items', value: 1, category: 'Context' },
  { id: 'authority', label: 'Has authority (noble, judge)', value: 1, category: 'Context' },
  { id: 'same-align', label: 'Same alignment', value: 1, category: 'Context' },
  { id: 'diff-align', label: 'Opposed alignment', value: -1, category: 'Context' },
  { id: 'in-lair', label: 'In their lair', value: -1, category: 'Context' },
  { id: 'hostile-already', label: 'Already hostile', value: -2, category: 'Context' },
  { id: 'already-indiff', label: 'Already indifferent', value: 1, category: 'Context' },
  { id: 'friends-burned', label: 'Friends burned in past', value: -1, category: 'Context' },
  { id: 'fears-loss', label: 'Fears loss of face', value: -1, category: 'Context' },

  // Bribery
  { id: 'bribe1', label: 'Bribe: 1 day wages', value: 1, category: 'Bribe' },
  { id: 'bribe2', label: 'Bribe: 1 week wages', value: 2, category: 'Bribe' },
  { id: 'bribe3', label: 'Bribe: 1 month wages', value: 3, category: 'Bribe' },
  { id: 'bribe-np1', label: 'Bribe (no prof): 1 week', value: 1, category: 'Bribe' },
  { id: 'bribe-np2', label: 'Bribe (no prof): 1 month', value: 2, category: 'Bribe' },
  { id: 'bribe-np3', label: 'Bribe (no prof): 1 year', value: 3, category: 'Bribe' },

  // Repeat attempts
  { id: 'attempt2', label: '2nd attempt', value: -1, category: 'Attempt' },
  { id: 'attempt3', label: '3rd attempt', value: -2, category: 'Attempt' },
  { id: 'attempt4', label: '4th+ attempt', value: -3, category: 'Attempt' },
]

const CATEGORIES = ['Ability', 'Proficiency', 'Situation', 'Context', 'Bribe', 'Attempt']

const REACTION_TABLE = [
  { min: -Infinity, max: 2, result: 'Hostile, attacks', color: '#7f1d1d' },
  { min: 3, max: 5, result: 'Unfriendly, may attack', color: '#b91c1c' },
  { min: 6, max: 8, result: 'Neutral, uncertain', color: '#d97706' },
  { min: 9, max: 11, result: 'Indifferent, uninterested', color: '#0369a1' },
  { min: 12, max: Infinity, result: 'Friendly, helpful', color: '#15803d' },
]

function getReaction(total: number) {
  return REACTION_TABLE.find(r => total >= r.min && total <= r.max) || REACTION_TABLE[2]
}

export function ReactionCalc({ dark }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [manualRoll, setManualRoll] = useState('')
  const [showResult, setShowResult] = useState(false)

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else {
        // CHA: only allow one
        if (id.startsWith('cha')) {
          for (const k of next) { if (k.startsWith('cha')) next.delete(k) }
        }
        // Diplomacy & Intimidation are mutually exclusive
        if (id === 'diplomacy') next.delete('intimidation')
        if (id === 'intimidation') next.delete('diplomacy')
        // Bribe: only one bribe level at a time
        if (id.startsWith('bribe')) {
          for (const k of next) { if (k.startsWith('bribe')) next.delete(k) }
        }
        // Attempt: only one at a time
        if (id.startsWith('attempt')) {
          for (const k of next) { if (k.startsWith('attempt')) next.delete(k) }
        }
        next.add(id)
      }
      return next
    })
    setShowResult(false)
  }

  // Warnings
  const warnings: string[] = []
  if (selected.has('intimidation')) warnings.push('Intimidation: no effect on creatures with 5+ HD')

  const totalMod = MODIFIERS.filter(m => selected.has(m.id)).reduce((sum, m) => sum + m.value, 0)
  const activeModifiers = MODIFIERS.filter(m => selected.has(m.id))

  const rollValue = parseInt(manualRoll) || 0
  const finalResult = rollValue + totalMod
  const reaction = getReaction(finalResult)

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnOn = 'bg-[#7c3aed] text-white'
  const btnOff = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>

      {/* Modifier categories */}
      {CATEGORIES.map(cat => {
        const mods = MODIFIERS.filter(m => m.category === cat)
        return (
          <div key={cat} className="mb-4">
            <label className={`block text-sm font-bold mb-2 ${muted}`}>{cat.toUpperCase()}</label>
            <div className="flex flex-wrap gap-2">
              {mods.map(m => (
                <button key={m.id} onClick={() => toggle(m.id)}
                  className={`px-3 py-2 rounded-xl font-bold text-sm transition-colors ${selected.has(m.id) ? btnOn : btnOff}`}>
                  {m.label} ({m.value >= 0 ? '+' : ''}{m.value})
                </button>
              ))}
            </div>
          </div>
        )
      })}

      {/* Total modifier display */}
      <div className={`rounded-2xl border-2 ${border} ${bg} p-4 mb-4`}>
        <div className="text-center">
          <p className={`text-sm font-bold ${muted}`}>TOTAL MODIFIER</p>
          <p className={`text-5xl font-bold mt-1 ${totalMod >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalMod >= 0 ? '+' : ''}{totalMod}
          </p>
        </div>

        {activeModifiers.length > 0 && (
          <div className="mt-3 pt-3 border-t border-dashed" style={{ borderColor: dark ? '#3d3428' : '#c4a882' }}>
            <p className={`text-xs ${muted} mb-1`}>BREAKDOWN:</p>
            {activeModifiers.map(m => (
              <p key={m.id} className="text-sm">
                {m.value >= 0 ? '+' : ''}{m.value} {m.label}
              </p>
            ))}
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-3 pt-3 border-t border-dashed" style={{ borderColor: dark ? '#3d3428' : '#c4a882' }}>
            {warnings.map((w, i) => (
              <p key={i} className="text-sm text-amber-600 font-semibold">{w}</p>
            ))}
          </div>
        )}

        <button onClick={() => { setSelected(new Set()); setManualRoll(''); setShowResult(false) }}
          className={`w-full mt-3 py-2 rounded-xl text-sm font-bold ${btnOff}`}>
          CLEAR ALL
        </button>
      </div>

      {/* Enter 2d6 roll from table */}
      <div className={`rounded-2xl border-2 ${border} ${bg} p-4`}>
        <label className={`block text-sm font-bold mb-2 ${muted}`}>ENTER 2d6 ROLL FROM TABLE</label>
        <div className="flex gap-3 items-end">
          <input type="number" inputMode="numeric" min="2" max="12"
            value={manualRoll}
            onFocus={e => e.target.select()}
            onChange={e => { setManualRoll(e.target.value); setShowResult(false) }}
            placeholder="-"
            className={`flex-1 py-4 px-4 rounded-xl text-3xl font-bold text-center border-2 ${border} ${bg} ${text}`}
            style={{ appearance: 'textfield', MozAppearance: 'textfield', WebkitAppearance: 'none' } as React.CSSProperties}
          />
          <button onClick={() => setShowResult(true)}
            className="py-4 px-6 rounded-xl bg-[#7c3aed] text-white font-bold text-lg active:scale-95">
            RESULT
          </button>
        </div>

        {showResult && rollValue >= 2 && (
          <div className="mt-4 rounded-xl p-4 text-center" style={{ backgroundColor: reaction.color + '22' }}>
            <p className={`text-sm ${muted}`}>
              2d6 = {rollValue} {totalMod >= 0 ? '+' : ''}{totalMod} = {finalResult}
            </p>
            <p className="text-3xl font-bold mt-1" style={{ color: reaction.color }}>
              {reaction.result}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
