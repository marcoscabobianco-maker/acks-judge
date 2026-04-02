import { useState } from 'react'

interface Props {
  dark: boolean
}

function roll(sides: number) { return Math.floor(Math.random() * sides) + 1 }

const DAMAGE_TYPES = [
  'Bludgeoning', 'Piercing', 'Slashing', 'Savage (claws/bite)',
  'Fire/Acid', 'Lightning/Cold', 'Necrotic', 'Poisonous',
] as const

type DamageType = typeof DAMAGE_TYPES[number]

// Permanent wounds by damage type and d6 roll
const PERMANENT_WOUNDS: Record<DamageType, string[]> = {
  'Bludgeoning': [
    '1: Broken bone - arm useless for 2d6 weeks',
    '2: Broken ribs - half speed for 2d6 weeks',
    '3: Broken leg - half speed for 3d6 weeks, -1 DEX permanent',
    '4: Skull fracture - -1 INT permanent',
    '5: Internal bleeding - lose 1 HP/turn until treated',
    '6: Crushed hand/foot - lose 1d3 fingers/toes',
  ],
  'Piercing': [
    '1: Pierced lung - half speed for 2d6 weeks',
    '2: Pierced gut - infection risk, 2d6 weeks recovery',
    '3: Pierced shoulder - arm useless for 2d6 weeks, -1 STR permanent',
    '4: Pierced leg - half speed for 2d6 weeks, -1 DEX permanent',
    '5: Eye pierced - lose eye, -2 missile attacks permanent',
    '6: Severed tendon - -1 to attack throws permanent',
  ],
  'Slashing': [
    '1: Horrible scar - -1 CHA permanent',
    '2: Severed fingers - lose 1d3 fingers, -1 DEX permanent',
    '3: Severed ear - -1 hearing throws permanent',
    '4: Slashed leg - half speed for 2d6 weeks, -1 DEX permanent',
    '5: Severed hand/foot - lose hand or foot',
    '6: Severed arm/leg - lose limb',
  ],
  'Savage (claws/bite)': [
    '1: Mangled face - horrible scarring, -2 CHA permanent',
    '2: Torn muscles - -1 STR permanent',
    '3: Mauled leg - half speed for 3d6 weeks, -1 DEX permanent',
    '4: Gouged eye - lose eye, -2 missile attacks permanent',
    '5: Ripped ear/nose - -1 CHA permanent, hearing impaired',
    '6: Disemboweled - 2d6 weeks recovery, -1 CON permanent',
  ],
  'Fire/Acid': [
    '1: Minor burns - scarring, -1 CHA permanent',
    '2: Burned hand - -1 DEX permanent',
    '3: Severe burns - -2 CHA permanent, 3d6 weeks recovery',
    '4: Burned face - -1d4 CHA permanent, eyes damaged',
    '5: Burned lungs - -1 CON permanent, half speed for 2d6 weeks',
    '6: Melted features - -3 CHA permanent, 50% blind',
  ],
  'Lightning/Cold': [
    '1: Nerve damage - -1 DEX permanent',
    '2: Frostbitten extremities - lose 1d3 fingers/toes',
    '3: Muscle spasms - -1 STR permanent',
    '4: Heart damaged - -1 CON permanent',
    '5: Severe frostbite - lose hand or foot',
    '6: Brain damage - -1 INT and -1 WIS permanent',
  ],
  'Necrotic': [
    '1: Withered limb - -1 STR permanent',
    '2: Aged appearance - -1 CHA, +1d10 apparent years',
    '3: Life force drained - -1 CON permanent',
    '4: Weakened soul - -1 WIS permanent',
    '5: Enervated - -1 to all saves for 2d6 weeks',
    '6: Cursed wound - wound festers, -1 HP/day until remove curse',
  ],
  'Poisonous': [
    '1: Lingering weakness - -1 STR for 2d6 weeks',
    '2: Organ damage - -1 CON permanent',
    '3: Nerve damage - -1 DEX permanent',
    '4: Brain damage - -1 INT permanent',
    '5: System shock - -1 to all saves for 2d6 weeks',
    '6: Chronic condition - save vs poison daily for 2d6 weeks or bedridden',
  ],
}

// Condition by adjusted d20 roll
function getCondition(d20: number): { condition: string; recovery: string; color: string } {
  if (d20 <= 0) return { condition: 'INSTANTLY KILLED', recovery: 'Dead. No recovery possible.', color: '#7f1d1d' }
  if (d20 <= 5) return { condition: 'MORTALLY WOUNDED', recovery: 'Dies unless healed to 1+ HP within 1 round. 1 month bed rest.', color: '#b91c1c' }
  if (d20 <= 10) return { condition: 'GRIEVOUSLY WOUNDED', recovery: 'Dies unless healed to 1+ HP within 1 turn. 2 weeks bed rest.', color: '#dc2626' }
  if (d20 <= 15) return { condition: 'CRITICALLY WOUNDED', recovery: 'Dies unless healed to 1+ HP within 1 day. 1 week bed rest.', color: '#ea580c' }
  if (d20 <= 20) return { condition: 'IN SHOCK', recovery: 'Recovers with 1 HP. 1 week bed rest, or 1 day with magic.', color: '#d97706' }
  return { condition: 'KNOCKED OUT', recovery: 'Recovers with 1 HP in 1d10 rounds. No bed rest needed.', color: '#15803d' }
}

interface MWResult {
  d20Raw: number
  d6Raw: number
  modTotal: number
  d20Modified: number
  condition: { condition: string; recovery: string; color: string }
  permanentWound: string
  damageType: DamageType
  modBreakdown: string
}

export function MortalWounds({ dark }: Props) {
  const [damageType, setDamageType] = useState<DamageType>('Slashing')
  const [result, setResult] = useState<MWResult | null>(null)
  const [useManual, setUseManual] = useState(false)
  const [manualD20, setManualD20] = useState('')
  const [manualD6, setManualD6] = useState('')

  // Modifiers
  const [hpNeg, setHpNeg] = useState('minor')   // how negative
  const [hdType, setHdType] = useState('d8')     // hit die type
  const [conMod, setConMod] = useState(0)        // CON modifier
  const [treated, setTreated] = useState('round') // when treated

  const generate = () => {
    let d20Raw: number
    let d6Raw: number

    if (useManual) {
      d20Raw = parseInt(manualD20) || 0
      d6Raw = parseInt(manualD6) || 1
      if (d20Raw < 1 || d20Raw > 20) d20Raw = Math.max(1, Math.min(20, d20Raw))
      if (d6Raw < 1 || d6Raw > 6) d6Raw = Math.max(1, Math.min(6, d6Raw))
    } else {
      d20Raw = roll(20)
      d6Raw = roll(6)
    }

    // Calculate modifiers
    let mods = 0
    let breakdown = []

    // HP negative value modifier
    if (hpNeg === 'zero') { mods += 5; breakdown.push('+5 (exactly 0 HP)') }
    else if (hpNeg === 'minor') { /* -1 to -1/4 max: no mod */ }
    else if (hpNeg === 'quarter') { mods -= 2; breakdown.push('-2 (HP at -1/4 to -1/2 max)') }
    else if (hpNeg === 'half') { mods -= 4; breakdown.push('-4 (HP at -1/2 max or worse)') }

    // HD type bonus
    const hdBonuses: Record<string, number> = { 'd4': 0, 'd6': 2, 'd8': 4, 'd10': 6, 'd12': 8 }
    const hdBonus = hdBonuses[hdType] || 0
    if (hdBonus) { mods += hdBonus; breakdown.push(`+${hdBonus} (${hdType} HD)`) }

    // CON modifier
    if (conMod !== 0) { mods += conMod; breakdown.push(`${conMod >= 0 ? '+' : ''}${conMod} (CON mod)`) }

    // Treatment timing
    if (treated === 'round') { mods += 2; breakdown.push('+2 (treated within 1 round)') }
    else if (treated === 'turn') { mods += 1; breakdown.push('+1 (treated within 1 turn)') }
    else if (treated === 'day') { /* no mod */ }
    else if (treated === 'late') { mods -= 10; breakdown.push('-10 (treated after 24 hours)') }

    const d20Modified = d20Raw + mods
    const condition = getCondition(d20Modified)
    const wounds = PERMANENT_WOUNDS[damageType]
    const permanentWound = wounds[d6Raw - 1] || wounds[0]

    setResult({
      d20Raw, d6Raw, modTotal: mods, d20Modified,
      condition, permanentWound, damageType,
      modBreakdown: breakdown.length > 0 ? breakdown.join(', ') : 'No modifiers',
    })
  }

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnActive = 'bg-[#b91c1c] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Damage Type */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>DAMAGE TYPE</label>
      <div className="flex flex-wrap gap-2 mb-4">
        {DAMAGE_TYPES.map(dt => (
          <button key={dt} onClick={() => setDamageType(dt)}
            className={`px-3 py-2 rounded-xl font-bold text-sm transition-colors ${damageType === dt ? btnActive : btnInactive}`}>
            {dt}
          </button>
        ))}
      </div>

      {/* Modifiers */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>HP STATUS</label>
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { id: 'zero', label: 'Exactly 0 HP (+5)' },
          { id: 'minor', label: '-1 to -1/4 max' },
          { id: 'quarter', label: '-1/4 to -1/2 max' },
          { id: 'half', label: '-1/2 max or worse' },
        ].map(o => (
          <button key={o.id} onClick={() => setHpNeg(o.id)}
            className={`flex-1 py-2 rounded-xl font-bold text-sm ${hpNeg === o.id ? 'bg-[#7c3aed] text-white' : btnInactive}`}>
            {o.label}
          </button>
        ))}
      </div>

      <label className={`block text-sm font-bold mb-2 ${muted}`}>HIT DIE TYPE</label>
      <div className="flex gap-2 mb-4">
        {['d4', 'd6', 'd8', 'd10', 'd12'].map(hd => (
          <button key={hd} onClick={() => setHdType(hd)}
            className={`flex-1 py-2 rounded-xl font-bold text-sm ${hdType === hd ? 'bg-[#7c3aed] text-white' : btnInactive}`}>
            {hd}
          </button>
        ))}
      </div>

      <div className="flex gap-4 mb-4">
        <div className="flex-1">
          <label className={`block text-sm font-bold mb-2 ${muted}`}>CON MOD</label>
          <div className="flex gap-1">
            {[-3, -2, -1, 0, 1, 2, 3].map(m => (
              <button key={m} onClick={() => setConMod(m)}
                className={`flex-1 py-2 rounded-lg font-bold text-sm ${conMod === m ? 'bg-[#7c3aed] text-white' : btnInactive}`}>
                {m >= 0 ? `+${m}` : m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className={`block text-sm font-bold mb-2 ${muted}`}>TREATED WHEN?</label>
      <div className="flex gap-2 mb-5">
        {[
          { id: 'round', label: '1 round' },
          { id: 'turn', label: '1 turn' },
          { id: 'day', label: 'Same day' },
          { id: 'late', label: '24h+' },
        ].map(o => (
          <button key={o.id} onClick={() => setTreated(o.id)}
            className={`flex-1 py-2 rounded-xl font-bold text-sm ${treated === o.id ? 'bg-[#7c3aed] text-white' : btnInactive}`}>
            {o.label}
          </button>
        ))}
      </div>

      {/* Manual vs Auto toggle */}
      <div className="flex gap-2 mb-4">
        <button onClick={() => setUseManual(false)}
          className={`flex-1 py-3 rounded-xl font-bold text-base ${!useManual ? btnActive : btnInactive}`}>
          Auto Roll
        </button>
        <button onClick={() => setUseManual(true)}
          className={`flex-1 py-3 rounded-xl font-bold text-base ${useManual ? btnActive : btnInactive}`}>
          Enter Dice Manually
        </button>
      </div>

      {/* Manual dice input */}
      {useManual && (
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className={`block text-sm font-bold mb-1 ${muted}`}>d20 ROLL</label>
            <input
              type="number" min="1" max="20" value={manualD20}
              onChange={e => setManualD20(e.target.value)}
              placeholder="1-20"
              className={`w-full py-3 px-4 rounded-xl text-2xl font-bold text-center border-2 ${border} ${bg} ${text}`}
            />
          </div>
          <div className="flex-1">
            <label className={`block text-sm font-bold mb-1 ${muted}`}>d6 WOUND</label>
            <input
              type="number" min="1" max="6" value={manualD6}
              onChange={e => setManualD6(e.target.value)}
              placeholder="1-6"
              className={`w-full py-3 px-4 rounded-xl text-2xl font-bold text-center border-2 ${border} ${bg} ${text}`}
            />
          </div>
        </div>
      )}

      {/* Roll / Calculate button */}
      <button onClick={generate}
        className="w-full py-4 rounded-2xl bg-[#b91c1c] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg mb-6">
        {useManual ? 'CALCULATE RESULT' : 'ROLL MORTAL WOUNDS'}
      </button>

      {/* Result */}
      {result && (
        <div className={`rounded-2xl border-2 p-5 space-y-4`} style={{ borderColor: result.condition.color }}>
          {/* Condition - BIG */}
          <div className="text-center rounded-xl p-4" style={{ backgroundColor: result.condition.color + '22' }}>
            <p className="text-3xl font-bold" style={{ color: result.condition.color }}>
              {result.condition.condition}
            </p>
            <p className="text-lg mt-2" style={{ color: result.condition.color }}>
              {result.condition.recovery}
            </p>
          </div>

          {/* Permanent Wound */}
          <div className={`rounded-xl p-4 ${bg} border ${border}`}>
            <p className={`text-sm font-bold ${muted}`}>PERMANENT WOUND ({result.damageType})</p>
            <p className="text-xl font-bold mt-1">{result.permanentWound}</p>
          </div>

          {/* Dice breakdown */}
          <div className={`rounded-xl p-4 ${bg} border ${border}`}>
            <p className={`text-sm font-bold ${muted}`}>DICE</p>
            <div className="flex gap-4 mt-2">
              <div className="text-center">
                <p className={`text-xs ${muted}`}>d20 raw</p>
                <p className="text-2xl font-bold">{result.d20Raw}</p>
              </div>
              <div className="text-center">
                <p className={`text-xs ${muted}`}>mods</p>
                <p className="text-2xl font-bold">{result.modTotal >= 0 ? '+' : ''}{result.modTotal}</p>
              </div>
              <div className="text-center">
                <p className={`text-xs ${muted}`}>= modified</p>
                <p className="text-2xl font-bold">{result.d20Modified}</p>
              </div>
              <div className="text-center">
                <p className={`text-xs ${muted}`}>d6 wound</p>
                <p className="text-2xl font-bold">{result.d6Raw}</p>
              </div>
            </div>
            <p className={`text-xs mt-2 ${muted}`}>{result.modBreakdown}</p>
          </div>

          <button onClick={generate}
            className={`w-full py-3 rounded-xl font-bold text-lg ${dark ? 'bg-white/10 text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'}`}>
            REROLL
          </button>
        </div>
      )}
    </div>
  )
}
