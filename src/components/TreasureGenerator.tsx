import { useState } from 'react'
import data from '../data/treasure.json'
import spellData from '../data/spells.json'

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

function lookup(table: number[][], d100: number): string {
  for (const [low, high, name] of table) {
    if (d100 >= low && d100 <= high) return name as string
  }
  return 'Unknown'
}

// Spell lists by type and level for scroll generation
const spellsByTypeLevel: Record<string, Record<number, string[]>> = { Arcane: {}, Divine: {} }
for (const s of spellData as { name: string; magic?: string; level?: number }[]) {
  if (!s.magic || !s.level) continue
  if (s.magic.includes('Arcane')) {
    if (!spellsByTypeLevel.Arcane[s.level]) spellsByTypeLevel.Arcane[s.level] = []
    spellsByTypeLevel.Arcane[s.level].push(s.name)
  }
  if (s.magic.includes('Divine')) {
    if (!spellsByTypeLevel.Divine[s.level]) spellsByTypeLevel.Divine[s.level] = []
    spellsByTypeLevel.Divine[s.level].push(s.name)
  }
}

function randomSpell(type: string, level: number): string {
  const list = spellsByTypeLevel[type]?.[level]
  if (!list || list.length === 0) return `${type} L${level} spell`
  return list[roll(list.length) - 1]
}

function generateScrollContents(scrollType: string): string {
  // Determine number of spells and type
  // ACKS scrolls: 1-7 spells, arcane or divine
  const isArcane = !scrollType.toLowerCase().includes('divine') && !scrollType.toLowerCase().includes('protection')

  if (scrollType.toLowerCase().includes('protection')) {
    return scrollType // Protection scrolls don't have spell lists
  }

  const magicType = isArcane ? 'Arcane' : 'Divine'

  // Number of spells on scroll (from ACKS tables)
  // Typical: 1 spell (common), 2-3 spells (uncommon), up to 7 (rare)
  let numSpells = 1
  const r = roll(100)
  if (r <= 50) numSpells = 1
  else if (r <= 70) numSpells = 2
  else if (r <= 85) numSpells = 3
  else if (r <= 93) numSpells = roll(3) + 2  // 3-5
  else numSpells = roll(3) + 4  // 5-7

  // Generate spell levels (weighted toward lower levels)
  const spells: string[] = []
  for (let i = 0; i < numSpells; i++) {
    let spellLevel: number
    const lr = roll(20)
    if (lr <= 8) spellLevel = 1
    else if (lr <= 13) spellLevel = 2
    else if (lr <= 16) spellLevel = 3
    else if (lr <= 18) spellLevel = 4
    else if (lr <= 19) spellLevel = 5
    else spellLevel = 6
    spells.push(`L${spellLevel}: ${randomSpell(magicType, spellLevel)}`)
  }

  return `Scroll (${magicType}, ${numSpells} spell${numSpells > 1 ? 's' : ''}):\n  ${spells.join('\n  ')}`
}

function rollMagicItemName(): string {
  const r1 = roll(100)
  const category = lookup(data.magicItemType as number[][], r1)
  const r2 = roll(100)
  if (category === 'Potions') return 'Potion: ' + lookup(data.potions as number[][], r2)
  if (category === 'Rings') return 'Ring: ' + lookup(data.rings as number[][], r2)
  if (category === 'Scrolls') {
    const scrollType = lookup(data.scrolls as number[][], r2)
    return generateScrollContents(scrollType)
  }
  if (category.includes('Rods')) return lookup(data.rods as number[][], r2)
  if (category === 'Swords') return lookup(data.swords as number[][], r2)
  if (category.includes('Miscellaneous Magic')) return lookup(data.miscMagic as number[][], r2)
  if (category === 'Armor') return `Armor ${['+1','+1','+1','+2','+2','+3'][roll(6)-1]}`
  return category
}

// Objects of art - gothic/Transylvanian flavor
const ART_OBJECTS = [
  'Tarnished silver hand mirror with wolf motif',
  'Ornate black iron candelabra, 5 arms',
  'Carved ivory chess set (missing the king)',
  'Stained glass medallion depicting a blood-red moon',
  'Embroidered silk funeral shroud with gold thread',
  'Jeweled reliquary containing a saint\'s finger bone',
  'Lacquered wooden icon of a weeping madonna',
  'Crystal decanter etched with grape vines and thorns',
  'Silver-plated skull goblet with garnet eyes',
  'Antique brass astrolabe of Zaharan design',
  'Velvet-lined coffin brooch with tiny ruby clasp',
  'Hand-painted porcelain music box (plays a dirge)',
  'Wrought iron crown of thorns, ceremonial',
  'Leather-bound grimoire cover (empty, but ornate)',
  'Obsidian dagger with gold wire handle (decorative)',
  'Tapestry fragment depicting a castle siege',
  'Amber pendant containing a preserved spider',
  'Bone-inlaid wooden jewelry box with secret compartment',
  'Copper orrery showing three moons',
  'Tinted glass perfume bottles (set of 4) with silver caps',
  'Brocade cloak with ermine trim, moth-eaten but fine',
  'Gilded wooden icon of the Church of Light',
  'Bronze funeral mask with closed eyes',
  'Mother-of-pearl inlaid lute (missing 2 strings)',
  'Carved jet mourning brooch with hair insert',
  'Silver snuff box engraved with bat wings',
  'Enameled copper censer shaped like a dragon',
  'Miniature portrait of a noblewoman in a garnet frame',
  'Pewter ceremonial chalice with blood-red enamel',
  'Bundle of hand-written love letters tied with black ribbon',
]

// Treasure by dungeon level - based on ACKS expected treasure per level
// Average treasure per dungeon room should be ~treasure type value / rooms
function generateTreasureByLevel(level: number): string[] {
  const results: string[] = []

  // Gold - scales with level
  const goldBase = level * level * 50
  const goldVariance = Math.floor(goldBase * 0.5)
  const gold = goldBase + roll(goldVariance + 1) - Math.floor(goldVariance / 2)
  if (gold > 0) results.push(`${gold.toLocaleString()} gp`)

  // Silver
  const silver = level * roll(6) * 100
  if (silver > 0 && roll(4) >= 2) results.push(`${silver.toLocaleString()} sp`)

  // Copper (low levels mainly)
  if (level <= 3 && roll(4) >= 2) {
    const copper = roll(6) * 500
    results.push(`${copper.toLocaleString()} cp`)
  }

  // Gems - chance increases with level
  const gemChance = 20 + level * 10
  if (roll(100) <= gemChance) {
    const numGems = Math.max(1, rollDice(`1d${Math.min(level + 1, 6)}`))
    const gemValues = [10, 25, 50, 75, 100, 250, 500, 750, 1000]
    const maxIdx = Math.min(level + 2, gemValues.length - 1)
    const gemVal = gemValues[roll(maxIdx + 1) - 1]
    results.push(`${numGems} gem${numGems > 1 ? 's' : ''} (~${gemVal}gp each)`)
  }

  // Jewelry / Objects of Art
  const artChance = 15 + level * 8
  if (roll(100) <= artChance) {
    const numArt = Math.max(1, rollDice(`1d${Math.min(level, 4)}`))
    for (let i = 0; i < numArt; i++) {
      const artObj = ART_OBJECTS[roll(ART_OBJECTS.length) - 1]
      const artValue = [50, 100, 150, 200, 300, 500, 750, 1000][Math.min(level - 1, 7)]
      const variance = Math.floor(artValue * 0.3)
      const finalVal = artValue + roll(variance + 1) - Math.floor(variance / 2)
      results.push(`ART: ${artObj} (~${finalVal}gp)`)
    }
  }

  // Magic items - rare at low levels, more common at high
  const magicChance = level * 8 + (level >= 4 ? 15 : 0)
  if (roll(100) <= magicChance) {
    const numMagic = level >= 6 ? rollDice('1d3') : 1
    for (let i = 0; i < numMagic; i++) {
      results.push(`MAGIC: ${rollMagicItemName()}`)
    }
  }

  if (results.length === 0) {
    results.push(`${(level * roll(6) * 10).toLocaleString()} gp`)
  }

  return results
}

export function TreasureGenerator({ dark }: Props) {
  const [level, setLevel] = useState(3)
  const [hoardResults, setHoardResults] = useState<string[] | null>(null)
  const [singleResults, setSingleResults] = useState<string[]>([])

  const generateHoard = () => {
    setHoardResults(generateTreasureByLevel(level))
  }

  const rollSingleMagic = () => {
    setSingleResults(prev => [rollMagicItemName(), ...prev].slice(0, 20))
  }

  const rollSingleGem = () => {
    const r = roll(20) + roll(20)
    let value = 'avg. 100'
    let type = 'Standard'
    for (const [rollRange, v, t] of data.gems) {
      const parts = String(rollRange).split('-')
      const lo = parseInt(parts[0])
      const hi = parts.length >= 2 ? parseInt(parts[1]) : lo
      if (r >= lo && r <= hi) { value = String(v); type = String(t); break }
    }
    setSingleResults(prev => [`GEM: ${type} (${value}gp) [2d20=${r}]`, ...prev].slice(0, 20))
  }

  const rollSingleJewelry = () => {
    const r = roll(20) + roll(20)
    let value = 'avg. 225'
    let type = 'Trinket'
    for (const [rollRange, v, t] of data.jewelry) {
      const parts = String(rollRange).split('-')
      const lo = parseInt(parts[0])
      const hi = parts.length >= 2 ? parseInt(parts[1]) : lo
      if (r >= lo && r <= hi) { value = String(v); type = String(t); break }
    }
    setSingleResults(prev => [`JEWELRY: ${type} (${value}gp) [2d20=${r}]`, ...prev].slice(0, 20))
  }

  const rollArtObject = () => {
    const obj = ART_OBJECTS[roll(ART_OBJECTS.length) - 1]
    const val = [50, 100, 200, 300, 500, 750, 1000][roll(7) - 1]
    setSingleResults(prev => [`ART: ${obj} (~${val}gp)`, ...prev].slice(0, 20))
  }

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'
  const btnActive = 'bg-[#b45309] text-white'

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>

      {/* === HOARD BY LEVEL === */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>TREASURE HOARD BY DUNGEON LEVEL</label>
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(l => (
          <button key={l} onClick={() => setLevel(l)}
            className={`flex-1 py-3 rounded-xl font-bold text-lg ${level === l ? btnActive : btnInactive}`}>
            {l}
          </button>
        ))}
      </div>

      <button onClick={generateHoard}
        className="w-full py-4 rounded-2xl bg-[#b45309] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg mb-4">
        GENERATE HOARD (Level {level})
      </button>

      {hoardResults && (
        <div className={`rounded-2xl border-2 border-amber-500 ${bg} p-4 mb-6`}>
          <p className={`text-sm font-bold mb-2`} style={{ color: '#b45309' }}>TREASURE HOARD - LEVEL {level}</p>
          {hoardResults.map((r, i) => (
            <p key={i} className={`text-lg font-semibold whitespace-pre-line ${r.startsWith('MAGIC') ? 'text-purple-600' : r.startsWith('ART') ? 'text-amber-700' : ''}`}>
              {r}
            </p>
          ))}
          <button onClick={generateHoard}
            className={`w-full mt-3 py-2 rounded-xl text-sm font-bold ${btnInactive}`}>
            REROLL HOARD
          </button>
        </div>
      )}

      {/* === INDIVIDUAL ROLLS === */}
      <div className={`border-t-2 ${border} pt-4 mt-2`}>
        <label className={`block text-sm font-bold mb-3 ${muted}`}>INDIVIDUAL ROLLS</label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button onClick={rollSingleMagic}
            className="py-3 rounded-xl bg-[#7c3aed] text-white font-bold text-base active:scale-95">
            Magic Item
          </button>
          <button onClick={rollSingleGem}
            className="py-3 rounded-xl bg-[#0369a1] text-white font-bold text-base active:scale-95">
            Gem
          </button>
          <button onClick={rollSingleJewelry}
            className="py-3 rounded-xl bg-[#b45309] text-white font-bold text-base active:scale-95">
            Jewelry
          </button>
          <button onClick={rollArtObject}
            className="py-3 rounded-xl bg-[#92400e] text-white font-bold text-base active:scale-95">
            Art Object
          </button>
        </div>

        {singleResults.length > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between items-center mb-2">
              <span className={`text-xs ${muted}`}>RESULTS</span>
              <button onClick={() => setSingleResults([])} className={`text-xs ${muted}`}>Clear</button>
            </div>
            {singleResults.map((r, i) => (
              <div key={i} className={`rounded-xl p-3 ${bg} border ${border}`}>
                <p className={`text-lg font-semibold whitespace-pre-line ${r.startsWith('MAGIC') || r.startsWith('Scroll') ? 'text-purple-600' : r.startsWith('ART') ? 'text-amber-700' : r.startsWith('GEM') ? 'text-blue-600' : 'text-amber-600'}`}>
                  {r}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
