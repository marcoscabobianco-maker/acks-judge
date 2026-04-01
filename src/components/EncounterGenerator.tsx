import { useState } from 'react'
import encounterData from '../data/encounters.json'
import monsterData from '../data/monsters.json'
import treasureTypes from '../data/treasure_types.json'
import treasureItems from '../data/treasure.json'

interface Props {
  dark: boolean
}

type Zone = 'Civilized' | 'Borderlands' | 'Outlands' | 'Unsettled'

const TERRAINS = Object.keys(encounterData.monstersByTerrain)

const RARITY: Record<Zone, { common: number; uncommon: number; rare: number }> = {
  Civilized:   { common: 14, uncommon: 19, rare: 20 },
  Borderlands: { common: 12, uncommon: 18, rare: 20 },
  Outlands:    { common: 10, uncommon: 15, rare: 19 },
  Unsettled:   { common: 8,  uncommon: 14, rare: 18 },
}

const FREQ: Record<Zone, number> = {
  Civilized: 6, Borderlands: 6, Outlands: 5, Unsettled: 5,
}

function roll(sides: number) { return Math.floor(Math.random() * sides) + 1 }

function rollDice(expr: string): number {
  const m = expr.match(/(\d+)d(\d+)([+-]\d+)?/)
  if (!m) return parseInt(expr) || 0
  let total = 0
  for (let i = 0; i < parseInt(m[1]); i++) total += roll(parseInt(m[2]))
  if (m[3]) total += parseInt(m[3])
  return total
}

function parseHD(hd: string): { dice: number; bonus: number } {
  // Parse "3+1", "1-1", "5", "6***", "1/2" etc
  const clean = hd.replace(/\*/g, '')
  if (clean.includes('/')) return { dice: 0, bonus: 1 } // 1/2 HD = 1 HP basically
  const m = clean.match(/^(\d+)([+-](\d+))?$/)
  if (!m) return { dice: parseInt(clean) || 1, bonus: 0 }
  return { dice: parseInt(m[1]), bonus: m[2] ? parseInt(m[2]) : 0 }
}

function rollHP(hd: string): number {
  const { dice, bonus } = parseHD(hd)
  let total = bonus
  for (let i = 0; i < dice; i++) total += roll(8) // d8 per HD
  return Math.max(1, total)
}

function getRarity(d20: number, zone: Zone): string {
  const r = RARITY[zone]
  if (d20 <= r.common) return 'Common'
  if (d20 <= r.uncommon) return 'Uncommon'
  if (d20 <= r.rare) return 'Rare'
  return 'Very Rare'
}

function lookup(table: number[][], d100: number): string {
  for (const [low, high, name] of table) {
    if (d100 >= low && d100 <= high) return name as string
  }
  return 'Unknown'
}

function rollMagicItem(): string {
  const r1 = roll(100)
  const category = lookup(treasureItems.magicItemType as number[][], r1)
  const r2 = roll(100)
  let item = ''
  if (category === 'Potions') item = lookup(treasureItems.potions as number[][], r2)
  else if (category === 'Rings') item = lookup(treasureItems.rings as number[][], r2)
  else if (category === 'Scrolls') item = lookup(treasureItems.scrolls as number[][], r2)
  else if (category.includes('Rods')) item = lookup(treasureItems.rods as number[][], r2)
  else if (category === 'Swords') item = lookup(treasureItems.swords as number[][], r2)
  else if (category.includes('Miscellaneous Magic')) item = lookup(treasureItems.miscMagic as number[][], r2)
  else if (category.includes('Weapon')) item = lookup(treasureItems.swords as number[][], r2)
  else if (category === 'Armor') {
    const b = ['+1', '+1', '+1', '+2', '+2', '+3']
    item = `Armor ${b[roll(6) - 1]}`
  }
  return item || category
}

interface TreasureResult {
  coins: string[]
  gems: string[]
  jewelry: string[]
  magicItems: string[]
  totalGp: number
}

function generateTreasure(typeKey: string): TreasureResult | null {
  const tt = (treasureTypes as Record<string, Record<string, { chance: string; dice: string } | null>>)[typeKey]
  if (!tt) return null

  const result: TreasureResult = { coins: [], gems: [], jewelry: [], magicItems: [], totalGp: 0 }

  function checkRoll(entry: { chance: string; dice: string } | null | undefined): { passed: boolean; dice: string } {
    if (!entry) return { passed: false, dice: '' }
    const chanceMatch = entry.chance.match(/(\d+)%/)
    if (!chanceMatch) return { passed: true, dice: entry.dice || entry.chance }
    const chance = parseInt(chanceMatch[1])
    return { passed: roll(100) <= chance, dice: entry.dice || '' }
  }

  // Coins
  const coinTypes = [
    { key: 'copper', name: 'cp', gpRate: 0.01 },
    { key: 'silver', name: 'sp', gpRate: 0.1 },
    { key: 'electrum', name: 'ep', gpRate: 0.5 },
    { key: 'gold', name: 'gp', gpRate: 1 },
    { key: 'platinum', name: 'pp', gpRate: 5 },
  ]
  for (const ct of coinTypes) {
    const check = checkRoll(tt[ct.key] as { chance: string; dice: string } | null)
    if (check.passed && check.dice) {
      const diceMatch = check.dice.match(/(\d+d\d+)/)
      if (diceMatch) {
        const amount = rollDice(diceMatch[1]) * 1000
        result.coins.push(`${amount.toLocaleString()} ${ct.name}`)
        result.totalGp += amount * ct.gpRate
      }
    }
  }

  // Gems
  const gemCheck = checkRoll(tt.gems as { chance: string; dice: string } | null)
  if (gemCheck.passed && gemCheck.dice) {
    const diceMatch = gemCheck.dice.match(/(\d+d\d+)/)
    if (diceMatch) {
      const count = rollDice(diceMatch[1])
      const gemType = gemCheck.dice.includes('brilliant') ? 'brilliant' :
                      gemCheck.dice.includes('ornamental') ? 'ornamental' : 'gem'
      const values: Record<string, number> = { ornamental: 30, gem: 100, brilliant: 500 }
      const val = values[gemType] || 100
      result.gems.push(`${count} ${gemType}s (~${count * val} gp)`)
      result.totalGp += count * val
    }
  }

  // Jewelry
  const jewCheck = checkRoll(tt.jewelry as { chance: string; dice: string } | null)
  if (jewCheck.passed && jewCheck.dice) {
    const diceMatch = jewCheck.dice.match(/(\d+d\d+)/)
    if (diceMatch) {
      const count = rollDice(diceMatch[1])
      const jewType = jewCheck.dice.includes('trinket') ? 'trinket' :
                      jewCheck.dice.includes('costume') ? 'costume jewelry' : 'jewelry'
      const values: Record<string, number> = { trinket: 225, 'costume jewelry': 225, jewelry: 1000 }
      const val = values[jewType] || 225
      result.jewelry.push(`${count} ${jewType}s (~${count * val} gp)`)
      result.totalGp += count * val
    }
  }

  // Magic Items
  const magicCheck = checkRoll(tt.magic as { chance: string; dice: string } | null)
  if (magicCheck.passed) {
    const fullText = (tt.magic as { chance: string; dice: string })?.chance + ' ' + ((tt.magic as { chance: string; dice: string })?.dice || '')
    // Count how many magic items
    const anyMatch = fullText.match(/any\s+(\d+)/i)
    const potionMatch = fullText.match(/(\d+)\s+potion/i)
    const scrollMatch = fullText.match(/(\d+)\s+scroll/i)
    const swaMatch = fullText.match(/(\d+)\s+sword/i)

    if (anyMatch) {
      const count = parseInt(anyMatch[1])
      for (let i = 0; i < count; i++) result.magicItems.push(rollMagicItem())
    }
    if (potionMatch) {
      const count = parseInt(potionMatch[1])
      for (let i = 0; i < count; i++) {
        const r = roll(100)
        result.magicItems.push(lookup(treasureItems.potions as number[][], r))
      }
    }
    if (scrollMatch) {
      const count = parseInt(scrollMatch[1])
      for (let i = 0; i < count; i++) {
        const r = roll(100)
        result.magicItems.push(lookup(treasureItems.scrolls as number[][], r))
      }
    }
    if (swaMatch) {
      result.magicItems.push(rollMagicItem())
    }
    // If nothing matched but passed, give at least 1
    if (result.magicItems.length === 0) {
      result.magicItems.push(rollMagicItem())
    }
  }

  return result
}

interface EncResult {
  hasEncounter: boolean
  freqRoll: number
  freqTarget: number
  rarity?: string
  rarityRoll?: number
  monster?: string
  monsterRoll?: number
  distanceFeet?: number
  surpriseMon?: string
  numAppearing?: number
  hpList?: number[]
}

export function EncounterGenerator({ dark }: Props) {
  const [terrain, setTerrain] = useState(TERRAINS[0])
  const [zone, setZone] = useState<Zone>('Borderlands')
  const [result, setResult] = useState<EncResult | null>(null)
  const [reactionResult, setReactionResult] = useState<string | null>(null)
  const [moraleResult, setMoraleResult] = useState<string | null>(null)
  const [treasureResult, setTreasureResult] = useState<TreasureResult | null>(null)
  const [currentHP, setCurrentHP] = useState<number[]>([])
  const [selectedCreature, setSelectedCreature] = useState<number | null>(null)
  const [damageInput, setDamageInput] = useState('')

  const checkEncounter = () => {
    setReactionResult(null)
    setMoraleResult(null)
    setTreasureResult(null)
    setCurrentHP([])
    setSelectedCreature(null)
    setDamageInput('')
    const freqTarget = FREQ[zone]
    const freqRoll = roll(6)

    if (freqRoll < freqTarget) {
      setResult({ hasEncounter: false, freqRoll, freqTarget })
      return
    }

    const rarityRoll = roll(20)
    const rarity = getRarity(rarityRoll, zone)

    const table = encounterData.monstersByTerrain[terrain as keyof typeof encounterData.monstersByTerrain]
    if (!table) {
      setResult({ hasEncounter: false, freqRoll, freqTarget })
      return
    }

    const monsterRoll = roll(20)
    const idx = Math.min(monsterRoll - 1, table.length - 1)
    const row = table[idx]

    let monster = ''
    const rarityMap: Record<string, number> = { 'Common': 0, 'Uncommon': 1, 'Rare': 2, 'Very Rare': 3 }
    const colIdx = rarityMap[rarity] ?? 0
    monster = row[colIdx] || row[0] || 'Unknown'
    if (monster === 'N/A' || monster === '-' || !monster.trim()) monster = row[0] || 'Unknown'

    let distDice = '4d6'
    if (terrain.includes('Forest') || terrain.includes('Jungle') || terrain.includes('Swamp')) distDice = '2d6'
    else if (terrain.includes('Hills') || terrain.includes('Mountain')) distDice = '3d6'
    const distanceFeet = rollDice(distDice) * 30

    // Monster surprise only (PCs handle their own at the table)
    const monSurp = roll(6)

    // Roll # appearing and HP now (so they don't change on re-render)
    const monStats = (monsterData as Record<string, Record<string, string | number>>)[monster]
    let numAppearing = 1
    let hpList: number[] = []
    if (monStats) {
      const numEnc = monStats.wildEnc ? String(monStats.wildEnc) : ''
      const numMatch = numEnc.match(/(\d+d\d+)/)
      numAppearing = numMatch ? rollDice(numMatch[1]) : 1
      hpList = Array.from({ length: Math.min(numAppearing, 20) }, () => rollHP(String(monStats.hd)))
    }

    setCurrentHP([...hpList])
    setResult({
      hasEncounter: true, freqRoll, freqTarget, rarity, rarityRoll,
      monster, monsterRoll, distanceFeet,
      surpriseMon: monSurp <= 2 ? `SURPRISED (rolled ${monSurp})` : `Not surprised (rolled ${monSurp})`,
      numAppearing, hpList,
    })
  }

  const rollReaction = () => {
    const r = roll(6) + roll(6)
    let reaction = ''
    if (r <= 2) reaction = 'Hostile, attacks'
    else if (r <= 5) reaction = 'Unfriendly, may attack'
    else if (r <= 8) reaction = 'Neutral, uncertain'
    else if (r <= 11) reaction = 'Indifferent, uninterested'
    else reaction = 'Friendly, helpful'
    setReactionResult(`${r}: ${reaction}`)
  }

  const rollMorale = () => {
    const moraleMod = stats?.morale != null ? Number(stats.morale) : 0
    const r = roll(6) + roll(6)
    const adjusted = r + moraleMod
    let result = ''
    if (adjusted <= 2) result = 'FLEE! Monsters surrender or rout immediately'
    else if (adjusted <= 5) result = 'FIGHTING WITHDRAWAL - retreat in order'
    else if (adjusted <= 8) result = 'WAVER - fight defensively, may flee next round'
    else result = 'HOLD - monsters continue fighting'
    setMoraleResult(`2d6=${r} ${moraleMod >= 0 ? '+' : ''}${moraleMod} ML = ${adjusted}: ${result}`)
  }

  const rollTreasure = (tt: string) => {
    const res = generateTreasure(tt)
    setTreasureResult(res)
  }

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnActive = 'bg-[#b91c1c] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'
  const alertBg = dark ? 'bg-red-900/30' : 'bg-red-50'
  const safeBg = dark ? 'bg-green-900/30' : 'bg-green-50'

  // Get monster stats
  const monsterName = result?.monster || ''
  const stats = (monsterData as Record<string, Record<string, string | number>>)[monsterName]
  const treasureTypeKey = stats?.tt ? String(stats.tt) : null

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      <label className={`block text-sm font-bold mb-2 ${muted}`}>TERRAIN</label>
      <select value={terrain} onChange={e => setTerrain(e.target.value)}
        className={`w-full py-3 px-4 rounded-xl text-lg font-semibold mb-4 border-2 ${border} ${bg} ${text}`}>
        {TERRAINS.map(t => <option key={t} value={t}>{t}</option>)}
      </select>

      <label className={`block text-sm font-bold mb-2 ${muted}`}>ZONE</label>
      <div className="flex gap-2 mb-6">
        {(['Civilized', 'Borderlands', 'Outlands', 'Unsettled'] as Zone[]).map(z => (
          <button key={z} onClick={() => setZone(z)}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-colors ${zone === z ? btnActive : btnInactive}`}>
            {z}
          </button>
        ))}
      </div>

      <button onClick={checkEncounter}
        className="w-full py-4 rounded-2xl bg-[#b91c1c] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg mb-6">
        CHECK FOR ENCOUNTER
      </button>

      {result && !result.hasEncounter && (
        <div className={`rounded-2xl border-2 ${border} p-5 ${safeBg}`}>
          <p className="text-2xl font-bold text-center text-green-700">No Encounter</p>
          <p className={`text-base text-center mt-2 ${muted}`}>
            Frequency: rolled {result.freqRoll}, needed {result.freqTarget}+
          </p>
        </div>
      )}

      {result && result.hasEncounter && (
        <div className={`rounded-2xl border-2 border-red-400 p-5 space-y-4 ${alertBg}`}>
          <p className="text-2xl font-bold text-center text-red-700">ENCOUNTER!</p>

          {/* Monster name */}
          <div className={`rounded-xl p-4 ${bg}`}>
            <p className={`text-sm font-bold ${muted}`}>MONSTER</p>
            <p className="text-2xl font-bold mt-1">{result.monster}</p>
            <p className={`text-base mt-1 ${muted}`}>
              {result.rarity} (d20: {result.rarityRoll}) | Roll: {result.monsterRoll}
            </p>
          </div>

          {/* Monster Stats */}
          {stats && (
            <div className={`rounded-xl p-4 border-2 border-dashed ${border} ${bg}`}>
              <p className={`text-sm font-bold mb-2 ${muted}`}>STATS</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div><p className={`text-xs ${muted}`}>AC</p><p className="text-2xl font-bold">{stats.ac}</p></div>
                <div><p className={`text-xs ${muted}`}>HD</p><p className="text-2xl font-bold">{stats.hd}</p></div>
                <div><p className={`text-xs ${muted}`}>ML</p><p className="text-2xl font-bold">{stats.morale ?? '?'}</p></div>
              </div>
              {stats.atk && <p className="text-base mt-2"><b>ATK:</b> {stats.atk}</p>}
              {stats.dmg && <p className="text-base"><b>DMG:</b> {stats.dmg}</p>}
              {stats.save && <p className="text-base"><b>Save:</b> {stats.save}</p>}
              {stats.xp && <p className={`text-sm ${muted}`}>XP: {stats.xp} each</p>}

              {/* HP Tracker */}
              {result.hpList && result.hpList.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dashed" style={{ borderColor: dark ? '#3d3428' : '#c4a882' }}>
                  <p className={`text-sm font-bold mb-2 ${muted}`}>
                    HP TRACKER ({result.numAppearing} creatures) — tap creature, write damage
                  </p>

                  {/* Creature buttons */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {result.hpList.map((maxHp, i) => {
                      const cur = currentHP[i] ?? maxHp
                      const isDead = cur <= 0
                      const isHurt = cur < maxHp && cur > 0
                      const isSelected = selectedCreature === i
                      return (
                        <button key={i}
                          onClick={() => setSelectedCreature(i)}
                          className={`flex flex-col items-center rounded-lg px-3 py-2 transition-all ${isDead ? 'opacity-40' : ''} ${isSelected ? 'ring-3 ring-red-500 scale-105' : ''}`}
                          style={{
                            backgroundColor: isDead ? (dark ? '#3b1010' : '#fecaca')
                              : isHurt ? (dark ? '#3b2810' : '#fef3c7')
                              : (dark ? '#1a1714' : '#fff8ee'),
                            minWidth: '56px',
                          }}>
                          <span className={`text-xs font-bold ${isSelected ? 'text-red-500' : muted}`}>#{i + 1}</span>
                          <span className={`text-xl font-bold ${isDead ? 'line-through text-red-500' : isHurt ? 'text-amber-600' : text}`}>
                            {cur}
                          </span>
                          <span className={`text-xs ${muted}`}>/ {maxHp}</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Damage input panel */}
                  {selectedCreature !== null && (() => {
                    const idx = selectedCreature
                    const maxHp = result.hpList![idx]
                    const cur = currentHP[idx] ?? maxHp
                    const isDead = cur <= 0
                    return (
                      <div className={`rounded-xl p-4 border-2 ${isDead ? 'border-red-500' : 'border-amber-500'} ${bg}`}>
                        <p className="text-lg font-bold text-center mb-3">
                          Creature #{idx + 1}: <span className={isDead ? 'text-red-500' : 'text-amber-600'}>{cur}</span> / {maxHp} HP
                          {isDead && <span className="text-red-500 ml-2">DEAD</span>}
                        </p>

                        {/* Big input for damage */}
                        <div className="flex gap-3 items-end">
                          <div className="flex-1">
                            <label className={`block text-sm font-bold mb-1 ${muted}`}>DAMAGE</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={damageInput}
                              onFocus={e => e.target.select()}
                              onChange={e => setDamageInput(e.target.value)}
                              placeholder="-"
                              className={`w-full py-4 px-4 rounded-xl text-3xl font-bold text-center border-2 ${border} ${bg} ${text}`}
                              style={{ appearance: 'textfield', MozAppearance: 'textfield', WebkitAppearance: 'none' } as React.CSSProperties}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => {
                              const dmg = parseInt(damageInput) || 0
                              if (dmg > 0) {
                                setCurrentHP(prev => {
                                  const next = [...prev]
                                  next[idx] = (next[idx] ?? maxHp) - dmg
                                  return next
                                })
                                setDamageInput('')
                              }
                            }}
                            className="flex-1 py-3 rounded-xl bg-[#dc2626] text-white font-bold text-lg active:scale-95 transition-transform">
                            APPLY DAMAGE
                          </button>
                          <button
                            onClick={() => {
                              const heal = parseInt(damageInput) || 0
                              if (heal > 0) {
                                setCurrentHP(prev => {
                                  const next = [...prev]
                                  next[idx] = Math.min(maxHp, (next[idx] ?? maxHp) + heal)
                                  return next
                                })
                                setDamageInput('')
                              }
                            }}
                            className={`flex-1 py-3 rounded-xl bg-[#15803d] text-white font-bold text-lg active:scale-95 transition-transform`}>
                            HEAL
                          </button>
                        </div>

                        {/* Quick set to exact HP */}
                        <button
                          onClick={() => {
                            const val = parseInt(damageInput) || 0
                            setCurrentHP(prev => {
                              const next = [...prev]
                              next[idx] = val
                              return next
                            })
                            setDamageInput('')
                          }}
                          className={`w-full mt-2 py-2 rounded-xl text-sm font-bold ${dark ? 'bg-white/10 text-gray-400' : 'bg-[#f0e8d8] text-[#6b5d4d]'}`}>
                          SET HP TO {damageInput || '0'} EXACTLY
                        </button>
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Distance */}
          <div className={`rounded-xl p-4 ${bg}`}>
            <p className={`text-sm font-bold ${muted}`}>DISTANCE</p>
            <p className="text-2xl font-bold mt-1">{result.distanceFeet} feet</p>
          </div>

          {/* Surprise - monsters only, PCs handle their own */}
          <div className={`rounded-xl p-4 ${bg}`}>
            <p className={`text-sm font-bold ${muted}`}>MONSTER SURPRISE</p>
            <p className="text-lg font-semibold mt-1">{result.surpriseMon}</p>
            <p className={`text-xs mt-1 ${muted}`}>PC surprise: each player rolls 1d6, surprised on 1-2</p>
          </div>

          {/* Reaction + Morale buttons side by side */}
          <div className="flex gap-2">
            <button onClick={rollReaction}
              className="flex-1 py-3 rounded-xl bg-[#7c3aed] text-white font-bold text-base active:scale-95 transition-transform">
              REACTION (2d6)
            </button>
            <button onClick={rollMorale}
              className="flex-1 py-3 rounded-xl bg-[#dc2626] text-white font-bold text-base active:scale-95 transition-transform">
              MORALE (2d6{stats?.morale != null ? (Number(stats.morale) >= 0 ? '+' : '') + stats.morale : ''})
            </button>
          </div>
          {reactionResult && (
            <div className={`rounded-xl p-4 ${bg}`}>
              <p className={`text-sm font-bold ${muted}`}>REACTION</p>
              <p className="text-xl font-bold mt-1">{reactionResult}</p>
            </div>
          )}
          {moraleResult && (
            <div className={`rounded-xl p-4 ${bg} border-2 border-red-400`}>
              <p className={`text-sm font-bold ${muted}`}>MORALE CHECK</p>
              <p className="text-xl font-bold mt-1">{moraleResult}</p>
            </div>
          )}

          {/* Treasure - only if monster has a treasure type */}
          {treasureTypeKey && treasureTypeKey !== 'None' && (
            <>
              <div className={`rounded-xl p-3 ${dark ? 'bg-amber-900/20' : 'bg-amber-50'} border ${dark ? 'border-amber-800' : 'border-amber-300'}`}>
                <p className={`text-sm font-bold ${muted}`}>TREASURE NOTE</p>
                <p className="text-base mt-1">Treasure Type {treasureTypeKey} = <b>lair treasure</b>. Monsters carry no treasure on them unless in their lair. Wandering monsters may carry small trinkets (1d6 cp to 1d6 sp each).</p>
              </div>
              <button onClick={() => rollTreasure(treasureTypeKey)}
                className="w-full py-3 rounded-xl bg-[#b45309] text-white font-bold text-lg active:scale-95 transition-transform">
                ROLL LAIR TREASURE (Type {treasureTypeKey})
              </button>

              {treasureResult && (
                <div className={`rounded-xl p-4 border-2 border-amber-500 ${bg}`}>
                  <p className={`text-sm font-bold mb-2`} style={{ color: '#b45309' }}>TREASURE</p>

                  {treasureResult.coins.length === 0 && treasureResult.gems.length === 0 &&
                   treasureResult.jewelry.length === 0 && treasureResult.magicItems.length === 0 ? (
                    <p className="text-lg italic">No treasure this time</p>
                  ) : (
                    <div className="space-y-2">
                      {treasureResult.coins.length > 0 && (
                        <div>
                          <p className={`text-sm font-bold ${muted}`}>COINS</p>
                          {treasureResult.coins.map((c, i) => (
                            <p key={i} className="text-lg font-semibold">{c}</p>
                          ))}
                        </div>
                      )}
                      {treasureResult.gems.length > 0 && (
                        <div>
                          <p className={`text-sm font-bold ${muted}`}>GEMS</p>
                          {treasureResult.gems.map((g, i) => (
                            <p key={i} className="text-lg font-semibold">{g}</p>
                          ))}
                        </div>
                      )}
                      {treasureResult.jewelry.length > 0 && (
                        <div>
                          <p className={`text-sm font-bold ${muted}`}>JEWELRY</p>
                          {treasureResult.jewelry.map((j, i) => (
                            <p key={i} className="text-lg font-semibold">{j}</p>
                          ))}
                        </div>
                      )}
                      {treasureResult.magicItems.length > 0 && (
                        <div>
                          <p className={`text-sm font-bold`} style={{ color: '#7c3aed' }}>MAGIC ITEMS</p>
                          {treasureResult.magicItems.map((m, i) => (
                            <p key={i} className="text-lg font-bold" style={{ color: '#7c3aed' }}>{m}</p>
                          ))}
                        </div>
                      )}
                      <p className={`text-sm ${muted} mt-2`}>
                        Est. total: ~{Math.round(treasureResult.totalGp).toLocaleString()} gp
                      </p>
                    </div>
                  )}

                  <button onClick={() => rollTreasure(treasureTypeKey)}
                    className={`w-full mt-3 py-2 rounded-lg text-sm font-bold ${dark ? 'bg-white/10 text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'}`}>
                    REROLL TREASURE
                  </button>
                </div>
              )}
            </>
          )}

          <p className={`text-xs text-center ${muted}`}>
            Freq: {result.freqRoll}/{result.freqTarget}+ | {terrain} | {zone}
            {treasureTypeKey ? ` | TT: ${treasureTypeKey}` : ''}
          </p>
        </div>
      )}
    </div>
  )
}
