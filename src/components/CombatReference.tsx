import { useState } from 'react'

interface Props {
  dark: boolean
}

// Attack Throws: Monster HD -> Fighter / Crusader-Thief / Mage -> Target
const ATTACK_THROWS = [
  { hd: '< 1', fighter: 11, crusThief: 11, mage: 11, target: '12+' },
  { hd: '1-1', fighter: 0, crusThief: 0, mage: 0, target: '11+' },
  { hd: '1', fighter: 1, crusThief: 1, mage: 1, target: '10+' },
  { hd: '1+', fighter: 1, crusThief: 1, mage: 2, target: '10+' },
  { hd: '2', fighter: 2, crusThief: 2, mage: 3, target: '9+' },
  { hd: '3', fighter: 3, crusThief: 3, mage: 4, target: '8+' },
  { hd: '4', fighter: 4, crusThief: 4, mage: 5, target: '7+' },
  { hd: '5', fighter: 5, crusThief: 5, mage: 6, target: '6+' },
  { hd: '6', fighter: 6, crusThief: 6, mage: 7, target: '5+' },
  { hd: '7', fighter: 7, crusThief: 7, mage: 8, target: '4+' },
  { hd: '8', fighter: 8, crusThief: 8, mage: 9, target: '3+' },
  { hd: '9', fighter: 9, crusThief: 9, mage: 10, target: '2+' },
  { hd: '10', fighter: 10, crusThief: 10, mage: 11, target: '1+' },
  { hd: '11', fighter: 11, crusThief: 11, mage: 12, target: '0+' },
  { hd: '12', fighter: 12, crusThief: 12, mage: 13, target: '-1+' },
  { hd: '13+', fighter: 13, crusThief: 13, mage: 14, target: '-2+' },
]

// Fighter Saving Throws by level
const FIGHTER_SAVES = [
  { level: '0', par: '16+', death: '17+', blast: '18+', imp: '19+', spell: '20+' },
  { level: '1', par: '14+', death: '15+', blast: '16+', imp: '17+', spell: '18+' },
  { level: '2-3', par: '13+', death: '14+', blast: '15+', imp: '16+', spell: '17+' },
  { level: '4-5', par: '12+', death: '13+', blast: '14+', imp: '15+', spell: '16+' },
  { level: '6-7', par: '11+', death: '12+', blast: '13+', imp: '14+', spell: '15+' },
  { level: '8-9', par: '10+', death: '11+', blast: '12+', imp: '13+', spell: '14+' },
  { level: '10-11', par: '9+', death: '10+', blast: '11+', imp: '12+', spell: '13+' },
  { level: '12-13', par: '8+', death: '9+', blast: '10+', imp: '11+', spell: '12+' },
  { level: '14+', par: '7+', death: '8+', blast: '9+', imp: '10+', spell: '11+' },
]

const MORALE_MODS = [
  { situation: 'First casualty', mod: '-1' },
  { situation: '25% casualties', mod: '-1' },
  { situation: '50% casualties', mod: '-2' },
  { situation: 'Each additional 25%', mod: '-1' },
  { situation: 'Ally slain or fled', mod: '-2' },
  { situation: 'Leader slain', mod: '-2' },
  { situation: 'Fighting hated enemy', mod: '+2' },
  { situation: 'Defending lair', mod: '+2' },
  { situation: 'Outnumber 2:1', mod: '+1' },
  { situation: 'Outnumber 3:1', mod: '+2' },
]

const ACTIONS = [
  { name: 'Attack (melee)', engaged: 'Yes', note: 'Roll attack throw vs AC' },
  { name: 'Attack (missile)', engaged: 'No', note: '-2 in melee; short/med/long range mods: 0/-2/-5' },
  { name: 'Cast Spell', engaged: 'Yes', note: 'Pre-declare; stationary; lose spell if damaged' },
  { name: 'Charge', engaged: 'No', note: '+2 attack, impact damage, but -2 AC until next init' },
  { name: 'Defensive Movement', engaged: 'Yes', note: 'Pre-declare; move half speed, no free attacks' },
  { name: 'Disengage', engaged: 'Yes', note: '5 ft step back without triggering free attack' },
  { name: 'Fighting Withdrawal', engaged: 'Yes', note: 'Move half speed backward; opponents follow' },
  { name: 'Full Retreat', engaged: 'Yes', note: 'Run away; opponents get free attack at +2' },
  { name: 'Move', engaged: 'No', note: 'Up to combat speed; can attack before or after' },
  { name: 'Set vs Charge', engaged: 'No', note: 'Spear/polearm: double damage vs charging enemy' },
  { name: 'Use Item', engaged: 'Yes', note: 'Potion, scroll, wand, etc.' },
]

type Tab = 'attacks' | 'saves' | 'actions' | 'morale'

export function CombatReference({ dark }: Props) {
  const [tab, setTab] = useState<Tab>('attacks')

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const headerBg = dark ? 'bg-[#4c1d95]' : 'bg-[#7c3aed]'
  const altRow = dark ? 'bg-[#1e1a15]' : 'bg-[#f5f0e8]'
  const btnActive = 'bg-[#7c3aed] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  const tabs: { id: Tab; label: string }[] = [
    { id: 'attacks', label: 'Attack' },
    { id: 'saves', label: 'Saves' },
    { id: 'actions', label: 'Actions' },
    { id: 'morale', label: 'Morale' },
  ]

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Sub-tabs */}
      <div className="flex gap-2 mb-4">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-3 rounded-xl font-bold text-base transition-colors ${tab === t.id ? btnActive : btnInactive}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Attack Throws */}
      {tab === 'attacks' && (
        <div className={`rounded-2xl border-2 ${border} overflow-hidden`}>
          <table className="w-full">
            <thead>
              <tr className={`${headerBg} text-white`}>
                <th className="px-3 py-3 text-left text-base font-bold">HD</th>
                <th className="px-3 py-3 text-center text-base font-bold">Target</th>
                <th className="px-3 py-3 text-center text-base font-bold">Fighter Lvl</th>
                <th className="px-3 py-3 text-center text-base font-bold">Crus/Thief</th>
                <th className="px-3 py-3 text-center text-base font-bold">Mage</th>
              </tr>
            </thead>
            <tbody>
              {ATTACK_THROWS.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? bg : altRow}>
                  <td className="px-3 py-3 text-lg font-bold">{row.hd}</td>
                  <td className="px-3 py-3 text-lg font-bold text-center">{row.target}</td>
                  <td className="px-3 py-3 text-lg text-center">{row.fighter}</td>
                  <td className="px-3 py-3 text-lg text-center">{row.crusThief}</td>
                  <td className="px-3 py-3 text-lg text-center">{row.mage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Saving Throws */}
      {tab === 'saves' && (
        <div>
          <p className={`text-sm mb-3 ${muted}`}>Fighter / Monster saving throws (other classes: see full tables)</p>
          <div className={`rounded-2xl border-2 ${border} overflow-hidden`}>
            <table className="w-full">
              <thead>
                <tr className={`${headerBg} text-white`}>
                  <th className="px-3 py-3 text-left text-base font-bold">Level</th>
                  <th className="px-2 py-3 text-center text-sm font-bold">Para</th>
                  <th className="px-2 py-3 text-center text-sm font-bold">Death</th>
                  <th className="px-2 py-3 text-center text-sm font-bold">Blast</th>
                  <th className="px-2 py-3 text-center text-sm font-bold">Impl</th>
                  <th className="px-2 py-3 text-center text-sm font-bold">Spell</th>
                </tr>
              </thead>
              <tbody>
                {FIGHTER_SAVES.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? bg : altRow}>
                    <td className="px-3 py-3 text-lg font-bold">{row.level}</td>
                    <td className="px-2 py-3 text-lg text-center">{row.par}</td>
                    <td className="px-2 py-3 text-lg text-center">{row.death}</td>
                    <td className="px-2 py-3 text-lg text-center">{row.blast}</td>
                    <td className="px-2 py-3 text-lg text-center">{row.imp}</td>
                    <td className="px-2 py-3 text-lg text-center">{row.spell}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Actions */}
      {tab === 'actions' && (
        <div className="space-y-3">
          {ACTIONS.map((a, i) => (
            <div key={i} className={`rounded-xl border ${border} p-4 ${bg}`}>
              <div className="flex justify-between items-start">
                <span className="text-lg font-bold">{a.name}</span>
                <span className={`text-sm px-2 py-1 rounded-lg font-semibold ${a.engaged === 'Yes' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                  {a.engaged === 'Yes' ? 'Engaged OK' : 'Not if engaged'}
                </span>
              </div>
              <p className={`text-base mt-1 ${muted}`}>{a.note}</p>
            </div>
          ))}
        </div>
      )}

      {/* Morale */}
      {tab === 'morale' && (
        <div>
          <p className={`text-base mb-3 ${muted}`}>Roll 2d6. If result &gt; morale score, unit flees/surrenders.</p>
          <div className={`rounded-2xl border-2 ${border} overflow-hidden`}>
            <table className="w-full">
              <thead>
                <tr className={`${headerBg} text-white`}>
                  <th className="px-4 py-3 text-left text-base font-bold">Situation</th>
                  <th className="px-4 py-3 text-center text-base font-bold">Mod</th>
                </tr>
              </thead>
              <tbody>
                {MORALE_MODS.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? bg : altRow}>
                    <td className="px-4 py-3 text-lg">{row.situation}</td>
                    <td className="px-4 py-3 text-lg font-bold text-center">{row.mod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
