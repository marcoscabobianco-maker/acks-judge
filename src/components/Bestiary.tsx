import { useState } from 'react'
import monsterData from '../data/monsters.json'
import treasureTypes from '../data/treasure_types.json'
import treasureItems from '../data/treasure.json'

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

function parseHD(hd: string): { dice: number; bonus: number } {
  const clean = String(hd).replace(/\*/g, '')
  if (clean.includes('/')) return { dice: 0, bonus: 1 }
  const m = clean.match(/^(\d+)([+-](\d+))?$/)
  if (!m) return { dice: parseInt(clean) || 1, bonus: 0 }
  return { dice: parseInt(m[1]), bonus: m[2] ? parseInt(m[2]) : 0 }
}

function rollHP(hd: string): number {
  const { dice, bonus } = parseHD(hd)
  let total = bonus
  for (let i = 0; i < dice; i++) total += roll(8)
  return Math.max(1, total)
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
  if (category === 'Potions') return lookup(treasureItems.potions as number[][], r2)
  if (category === 'Rings') return lookup(treasureItems.rings as number[][], r2)
  if (category === 'Scrolls') return lookup(treasureItems.scrolls as number[][], r2)
  if (category.includes('Rods')) return lookup(treasureItems.rods as number[][], r2)
  if (category === 'Swords') return lookup(treasureItems.swords as number[][], r2)
  if (category.includes('Miscellaneous Magic')) return lookup(treasureItems.miscMagic as number[][], r2)
  if (category === 'Armor') return `Armor ${['+1','+1','+1','+2','+2','+3'][roll(6)-1]}`
  return category
}

type MonsterStats = Record<string, string | number>
const allMonsters = monsterData as Record<string, MonsterStats>
const monsterNames = Object.keys(allMonsters).sort((a, b) => a.localeCompare(b))

export function Bestiary({ dark }: Props) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  // Combat state for selected monster
  const [hpList, setHpList] = useState<number[]>([])
  const [maxHpList, setMaxHpList] = useState<number[]>([])
  const [selectedCreature, setSelectedCreature] = useState<number | null>(null)
  const [damageInput, setDamageInput] = useState('')
  const [treasureResult, setTreasureResult] = useState<string[] | null>(null)

  const filtered = search.length < 2 ? monsterNames : monsterNames.filter(n => n.toLowerCase().includes(search.toLowerCase()))

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const cardBg = dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'
  const hoverBg = dark ? 'active:bg-[#2a2520]' : 'active:bg-[#fff8ee]'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  const [customCount, setCustomCount] = useState('')

  const generateHP = (useCustom: boolean) => {
    if (!selected) return
    const stats = allMonsters[selected]
    let num: number
    if (useCustom && customCount) {
      num = parseInt(customCount) || 1
    } else {
      const encExpr = stats.wildEnc ? String(stats.wildEnc) : ''
      const numMatch = encExpr.match(/(\d+d\d+)/)
      num = numMatch ? rollDice(numMatch[1]) : 1
    }
    num = Math.max(1, Math.min(num, 30))
    const hps = Array.from({ length: num }, () => rollHP(String(stats.hd)))
    setMaxHpList([...hps])
    setHpList([...hps])
    setSelectedCreature(null)
    setDamageInput('')
    setTreasureResult(null)
  }

  const rollTreasure = () => {
    if (!selected) return
    const stats = allMonsters[selected]
    const ttKey = stats.tt ? String(stats.tt) : null
    if (!ttKey || ttKey === 'None') return

    const tt = (treasureTypes as Record<string, Record<string, { chance: string; dice: string } | null>>)[ttKey]
    if (!tt) return

    const results: string[] = []

    // Coins
    for (const [key, name] of [['silver','sp'],['gold','gp'],['platinum','pp']] as const) {
      const entry = tt[key] as { chance: string; dice: string } | null
      if (!entry) continue
      const chanceMatch = entry.chance.match(/(\d+)%/)
      if (chanceMatch && roll(100) > parseInt(chanceMatch[1])) continue
      const diceMatch = (entry.dice || entry.chance).match(/(\d+d\d+)/)
      if (diceMatch) results.push(`${(rollDice(diceMatch[1]) * 1000).toLocaleString()} ${name}`)
    }

    // Gems
    const gems = tt.gems as { chance: string; dice: string } | null
    if (gems) {
      const ch = gems.chance.match(/(\d+)%/)
      if (!ch || roll(100) <= parseInt(ch[1])) {
        const dm = gems.dice?.match(/(\d+d\d+)/)
        if (dm) results.push(`${rollDice(dm[1])} gems`)
      }
    }

    // Magic
    const magic = tt.magic as { chance: string; dice: string } | null
    if (magic) {
      const fullText = magic.chance + ' ' + (magic.dice || '')
      const anyMatch = fullText.match(/any\s+(\d+)/i)
      const ch = magic.chance.match(/(\d+)%/)
      if (!ch || roll(100) <= parseInt(ch[1])) {
        const count = anyMatch ? parseInt(anyMatch[1]) : 1
        for (let i = 0; i < count; i++) results.push(`MAGIC: ${rollMagicItem()}`)
      }
    }

    setTreasureResult(results.length > 0 ? results : ['No treasure this time'])
  }

  // Detail view
  if (selected) {
    const stats = allMonsters[selected]
    if (!stats) { setSelected(null); return null }
    const ttKey = stats.tt ? String(stats.tt) : null
    const hasTreasure = ttKey && ttKey !== 'None'

    return (
      <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
        <button onClick={() => { setSelected(null); setHpList([]); setMaxHpList([]); setTreasureResult(null) }}
          className={`mb-4 px-4 py-2 rounded-xl font-bold text-base ${btnInactive}`}>
          &larr; Back to list
        </button>

        <h2 className="text-2xl font-bold mb-4">{selected}</h2>

        <div className={`rounded-2xl border-2 ${border} ${bg} p-5`}>
          {/* Big stats */}
          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div className={`rounded-xl p-3 ${cardBg}`}>
              <p className={`text-xs ${muted}`}>AC</p>
              <p className="text-3xl font-bold">{stats.ac}</p>
            </div>
            <div className={`rounded-xl p-3 ${cardBg}`}>
              <p className={`text-xs ${muted}`}>HD</p>
              <p className="text-3xl font-bold">{stats.hd}</p>
            </div>
            <div className={`rounded-xl p-3 ${cardBg}`}>
              <p className={`text-xs ${muted}`}>MORALE</p>
              <p className="text-3xl font-bold">{stats.morale ?? '?'}</p>
            </div>
          </div>

          {stats.atk && <div className={`rounded-xl p-3 mb-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}>ATTACKS</p><p className="text-xl font-semibold">{stats.atk}</p></div>}
          {stats.dmg && <div className={`rounded-xl p-3 mb-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}>DAMAGE</p><p className="text-xl font-semibold">{stats.dmg}</p></div>}

          <div className="flex gap-3 mb-3">
            {stats.save && <div className={`flex-1 rounded-xl p-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}>SAVE</p><p className="text-xl font-semibold">{stats.save}</p></div>}
            {stats.xp && <div className={`flex-1 rounded-xl p-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}>XP</p><p className="text-xl font-semibold">{stats.xp}</p></div>}
          </div>

          <div className="flex gap-3 mb-3">
            {stats.wildEnc && <div className={`flex-1 rounded-xl p-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}># WILDERNESS</p><p className="text-lg font-semibold">{stats.wildEnc}</p></div>}
            {stats.dunEnc && <div className={`flex-1 rounded-xl p-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}># DUNGEON</p><p className="text-lg font-semibold">{stats.dunEnc}</p></div>}
          </div>

          {hasTreasure && <div className={`rounded-xl p-3 mb-3 ${cardBg}`}><p className={`text-sm font-bold ${muted}`}>TREASURE TYPE</p><p className="text-xl font-bold">{ttKey}</p></div>}
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-4 space-y-3">
          {/* Random group */}
          <button onClick={() => generateHP(false)}
            className="w-full py-4 rounded-2xl bg-[#b91c1c] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg">
            GENERATE GROUP ({stats.wildEnc || '1'})
          </button>

          {/* Exact number */}
          <div className="flex gap-2">
            <input type="number" inputMode="numeric" min="1" max="30"
              value={customCount}
              onFocus={e => e.target.select()}
              onChange={e => setCustomCount(e.target.value)}
              placeholder="Exact #"
              className={`flex-1 py-3 px-4 rounded-xl text-xl font-bold text-center border-2 ${border} ${bg} ${text}`}
              style={{ appearance: 'textfield', MozAppearance: 'textfield', WebkitAppearance: 'none' } as React.CSSProperties}
            />
            <button onClick={() => generateHP(true)}
              className="flex-1 py-3 rounded-xl bg-[#92400e] text-white font-bold text-lg active:scale-95 transition-transform">
              GENERATE {customCount || '?'}
            </button>
          </div>

          {hasTreasure && (
            <button onClick={rollTreasure}
              className="w-full py-3 rounded-xl bg-[#b45309] text-white font-bold text-lg active:scale-95 transition-transform">
              ROLL LAIR TREASURE (Type {ttKey})
            </button>
          )}
        </div>

        {/* HP TRACKER */}
        {hpList.length > 0 && (
          <div className={`mt-4 rounded-2xl border-2 ${border} ${bg} p-4`}>
            <p className={`text-sm font-bold mb-2 ${muted}`}>
              HP TRACKER ({hpList.length} creatures) — tap creature, write damage
            </p>

            <div className="flex flex-wrap gap-2 mb-3">
              {maxHpList.map((maxHp, i) => {
                const cur = hpList[i]
                const isDead = cur <= 0
                const isHurt = cur < maxHp && cur > 0
                const isSel = selectedCreature === i
                return (
                  <button key={i} onClick={() => setSelectedCreature(i)}
                    className={`flex flex-col items-center rounded-lg px-3 py-2 transition-all ${isDead ? 'opacity-40' : ''} ${isSel ? 'ring-3 ring-red-500 scale-105' : ''}`}
                    style={{
                      backgroundColor: isDead ? (dark ? '#3b1010' : '#fecaca')
                        : isHurt ? (dark ? '#3b2810' : '#fef3c7')
                        : (dark ? '#1a1714' : '#fff8ee'),
                      minWidth: '56px',
                    }}>
                    <span className={`text-xs font-bold ${isSel ? 'text-red-500' : muted}`}>#{i+1}</span>
                    <span className={`text-xl font-bold ${isDead ? 'line-through text-red-500' : isHurt ? 'text-amber-600' : text}`}>{cur}</span>
                    <span className={`text-xs ${muted}`}>/ {maxHp}</span>
                  </button>
                )
              })}
            </div>

            {selectedCreature !== null && (() => {
              const idx = selectedCreature
              const maxHp = maxHpList[idx]
              const cur = hpList[idx]
              const isDead = cur <= 0
              return (
                <div className={`rounded-xl p-4 border-2 ${isDead ? 'border-red-500' : 'border-amber-500'} ${bg}`}>
                  <p className="text-lg font-bold text-center mb-3">
                    Creature #{idx+1}: <span className={isDead ? 'text-red-500' : 'text-amber-600'}>{cur}</span> / {maxHp} HP
                    {isDead && <span className="text-red-500 ml-2">DEAD</span>}
                  </p>
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <label className={`block text-sm font-bold mb-1 ${muted}`}>DAMAGE</label>
                      <input type="number" inputMode="numeric" value={damageInput}
                        onFocus={e => e.target.select()}
                        onChange={e => setDamageInput(e.target.value)}
                        placeholder="-"
                        className={`w-full py-4 px-4 rounded-xl text-3xl font-bold text-center border-2 ${border} ${bg} ${text}`}
                        style={{ appearance: 'textfield', MozAppearance: 'textfield', WebkitAppearance: 'none' } as React.CSSProperties}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => {
                      const dmg = parseInt(damageInput) || 0
                      if (dmg > 0) {
                        setHpList(prev => { const n = [...prev]; n[idx] -= dmg; return n })
                        setDamageInput('')
                      }
                    }} className="flex-1 py-3 rounded-xl bg-[#dc2626] text-white font-bold text-lg active:scale-95">
                      APPLY DAMAGE
                    </button>
                    <button onClick={() => {
                      const heal = parseInt(damageInput) || 0
                      if (heal > 0) {
                        setHpList(prev => { const n = [...prev]; n[idx] = Math.min(maxHp, n[idx] + heal); return n })
                        setDamageInput('')
                      }
                    }} className="flex-1 py-3 rounded-xl bg-[#15803d] text-white font-bold text-lg active:scale-95">
                      HEAL
                    </button>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* TREASURE RESULT */}
        {treasureResult && (
          <div className={`mt-4 rounded-2xl border-2 border-amber-500 ${bg} p-4`}>
            <p className={`text-sm font-bold mb-2`} style={{ color: '#b45309' }}>LAIR TREASURE (Type {ttKey})</p>
            {treasureResult.map((r, i) => (
              <p key={i} className={`text-lg font-semibold ${r.startsWith('MAGIC') ? 'text-purple-600' : ''}`}>{r}</p>
            ))}
            <button onClick={rollTreasure}
              className={`w-full mt-3 py-2 rounded-lg text-sm font-bold ${btnInactive}`}>
              REROLL TREASURE
            </button>
          </div>
        )}
      </div>
    )
  }

  // List view
  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      <div className={`flex items-center border rounded-xl px-3 py-3 mb-4 ${dark ? 'bg-white/10 border-white/20' : 'bg-white border-[#c4a882]'}`}>
        <svg className={`w-5 h-5 mr-2 ${muted}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search monsters..."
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
      <p className={`text-sm mb-3 ${muted}`}>{filtered.length} monsters</p>
      <div className="space-y-1">
        {filtered.map(name => {
          const s = allMonsters[name]
          return (
            <button key={name} onClick={() => { setSelected(name); setHpList([]); setMaxHpList([]); setTreasureResult(null); setCustomCount('') }}
              className={`w-full text-left px-4 py-3 rounded-xl border ${border} ${bg} ${hoverBg} flex items-center justify-between`}>
              <span className="text-lg font-semibold">{name}</span>
              <span className={`text-base ${muted}`}>AC {s.ac} HD {s.hd}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
