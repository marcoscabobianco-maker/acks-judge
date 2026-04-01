import { useState } from 'react'

interface Props {
  dark: boolean
}

// Turn Undead table from ACKS II
// Rows = Crusader level, Cols = Undead type
// Values: '-' = cannot turn, number = target on 2d6, 'T' = auto turn, 'D' = auto destroy
const UNDEAD_TYPES = [
  'Skeleton', 'Zombie', 'Ghoul', 'Wight', 'Wraith',
  'Mummy', 'Spectre', 'Vampire', 'Infernal'
]

const UNDEAD_HD = ['1', '2', '2+', '3', '4', '5+', '6', '7-9', '10+']

// Turn table: turnTable[crusaderLevel][undeadIndex]
// null = cannot, number = target on 2d6+, 'T' = auto turn, 'D' = auto destroy
type TurnValue = number | 'T' | 'D' | null

const TURN_TABLE: Record<number, TurnValue[]> = {
  1:  [7, 9, 11, null, null, null, null, null, null],
  2:  [5, 7, 9, 11, null, null, null, null, null],
  3:  [3, 5, 7, 9, 11, null, null, null, null],
  4:  ['T', 3, 5, 7, 9, 11, null, null, null],
  5:  ['T', 'T', 3, 5, 7, 9, 11, null, null],
  6:  ['D', 'T', 'T', 3, 5, 7, 9, 11, null],
  7:  ['D', 'D', 'T', 'T', 3, 5, 7, 9, 11],
  8:  ['D', 'D', 'D', 'T', 'T', 3, 5, 7, 9],
  9:  ['D', 'D', 'D', 'D', 'T', 'T', 3, 5, 7],
  10: ['D', 'D', 'D', 'D', 'D', 'T', 'T', 3, 5],
  11: ['D', 'D', 'D', 'D', 'D', 'D', 'T', 'T', 3],
  12: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'T', 'T'],
  13: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'T'],
  14: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
}

export function TurnUndead({ dark }: Props) {
  const [crusaderLevel, setCrusaderLevel] = useState(1)
  const [selectedUndead, setSelectedUndead] = useState<number | null>(null)

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnActive = 'bg-[#b45309] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'
  const cardBg = dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'

  const row = TURN_TABLE[crusaderLevel] || TURN_TABLE[1]

  function formatValue(v: TurnValue): string {
    if (v === null) return '-'
    if (v === 'T') return 'T'
    if (v === 'D') return 'D'
    return `${v}+`
  }

  function valueColor(v: TurnValue): string {
    if (v === null) return muted
    if (v === 'D') return 'text-red-600'
    if (v === 'T') return 'text-amber-600'
    return text
  }

  // HD affected: 2d6 HD worth of undead are turned/destroyed
  const selectedValue = selectedUndead !== null ? row[selectedUndead] : null

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>

      {/* Crusader Level */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>CRUSADER / CLERIC LEVEL</label>
      <div className="flex flex-wrap gap-1 mb-5">
        {[1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(l => (
          <button key={l} onClick={() => setCrusaderLevel(l)}
            className={`w-11 py-2 rounded-lg font-bold text-lg ${crusaderLevel === l ? btnActive : btnInactive}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Turn Table for this level */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>
        LEVEL {crusaderLevel} — TAP UNDEAD TYPE
      </label>
      <div className="space-y-2 mb-5">
        {UNDEAD_TYPES.map((name, i) => {
          const v = row[i]
          const isSel = selectedUndead === i
          const canTurn = v !== null
          return (
            <button key={i}
              onClick={() => canTurn ? setSelectedUndead(i) : null}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all
                ${isSel ? 'ring-3 ring-amber-500 border-amber-500' : `${border}`}
                ${canTurn ? `${bg} active:scale-[0.98]` : `${dark ? 'bg-[#1a1714]' : 'bg-gray-100'} opacity-50`}`}>
              <div className="flex items-center gap-3">
                <span className="text-lg font-semibold">{name}</span>
                <span className={`text-sm ${muted}`}>HD {UNDEAD_HD[i]}</span>
              </div>
              <span className={`text-2xl font-bold ${valueColor(v)}`}>
                {formatValue(v)}
              </span>
            </button>
          )
        })}
      </div>

      {/* Selected undead detail */}
      {selectedUndead !== null && selectedValue !== null && (
        <div className={`rounded-2xl border-2 border-amber-500 ${bg} p-4 mb-4`}>
          <p className="text-xl font-bold text-center mb-3">
            Turn {UNDEAD_TYPES[selectedUndead]} (HD {UNDEAD_HD[selectedUndead]})
          </p>

          {selectedValue === 'D' ? (
            <div className={`rounded-xl p-4 text-center ${dark ? 'bg-red-900/20' : 'bg-red-50'}`}>
              <p className="text-3xl font-bold text-red-600">AUTO DESTROY</p>
              <p className={`text-base mt-2 ${muted}`}>No roll needed. 2d6 HD worth destroyed.</p>
            </div>
          ) : selectedValue === 'T' ? (
            <div className={`rounded-xl p-4 text-center ${dark ? 'bg-amber-900/20' : 'bg-amber-50'}`}>
              <p className="text-3xl font-bold text-amber-600">AUTO TURN</p>
              <p className={`text-base mt-2 ${muted}`}>No roll needed. 2d6 HD worth turned (flee for 3d4 rounds).</p>
            </div>
          ) : (
            <div className={`rounded-xl p-4 text-center ${cardBg}`}>
              <p className="text-lg font-bold mb-1">Player rolls 2d6</p>
              <p className="text-4xl font-bold">{selectedValue}+ to Turn</p>
              <p className={`text-base mt-2 ${muted}`}>
                If successful: 2d6 HD worth turned (flee for 3d4 rounds).
              </p>
            </div>
          )}

          <div className={`rounded-xl p-3 mt-3 ${cardBg}`}>
            <p className={`text-sm font-bold ${muted}`}>REMEMBER</p>
            <p className="text-base mt-1">2d6 = HD worth of undead affected</p>
            <p className="text-base">Turned undead flee for 3d4 rounds</p>
            <p className="text-base">Destroyed undead crumble to dust</p>
            <p className={`text-sm mt-1 ${muted}`}>If HD rolled {'<'} single creature's HD, no effect</p>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className={`rounded-xl p-3 ${cardBg}`}>
        <p className={`text-sm font-bold mb-1 ${muted}`}>LEGEND</p>
        <p className="text-base"><span className="font-bold">X+</span> = need X or higher on 2d6</p>
        <p className="text-base"><span className="font-bold text-amber-600">T</span> = automatic turn (no roll)</p>
        <p className="text-base"><span className="font-bold text-red-600">D</span> = automatic destroy (no roll)</p>
        <p className="text-base"><span className="font-bold">-</span> = cannot turn at this level</p>
      </div>
    </div>
  )
}
