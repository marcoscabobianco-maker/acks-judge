import { useState } from 'react'

interface Props {
  dark: boolean
}

const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'] as const
const BIOMES = [
  { id: 'temperate', label: 'Temperate', baseTemp: 0, basePrecip: 0, baseWind: 0,
    seasonal: { Winter: { t: -2, p: 1, w: 2 }, Spring: { t: 1, p: 1, w: 1 }, Summer: { t: 3, p: -1, w: 0 }, Fall: { t: 0, p: 1, w: 1 } } },
  { id: 'cold', label: 'Cold / Tundra', baseTemp: -3, basePrecip: -1, baseWind: 1,
    seasonal: { Winter: { t: -5, p: 0, w: 3 }, Spring: { t: -2, p: 1, w: 2 }, Summer: { t: 1, p: 0, w: 1 }, Fall: { t: -3, p: 0, w: 2 } } },
  { id: 'arid', label: 'Arid / Desert', baseTemp: 2, basePrecip: -4, baseWind: 0,
    seasonal: { Winter: { t: 0, p: -3, w: 1 }, Spring: { t: 3, p: -4, w: 1 }, Summer: { t: 5, p: -5, w: 0 }, Fall: { t: 2, p: -4, w: 0 } } },
  { id: 'tropical', label: 'Tropical / Jungle', baseTemp: 3, basePrecip: 2, baseWind: 0,
    seasonal: { Winter: { t: 2, p: -1, w: 1 }, Spring: { t: 3, p: 1, w: 0 }, Summer: { t: 3, p: 3, w: 0 }, Fall: { t: 2, p: 2, w: 0 } } },
  { id: 'coastal', label: 'Coastal / Maritime', baseTemp: 1, basePrecip: 1, baseWind: 1,
    seasonal: { Winter: { t: -1, p: 2, w: 3 }, Spring: { t: 1, p: 1, w: 2 }, Summer: { t: 2, p: 0, w: 1 }, Fall: { t: 0, p: 2, w: 2 } } },
]

// Weather tables from ACKS II
const TEMP_TABLE: Record<string, { label: string; celsius: string; effect: string }> = {
  '-7': { label: 'Frigid', celsius: '-40\u00b0C or less', effect: 'Speed halved. Hypothermia risk (Death save). Cannot rest without fire + clothing. 10% disease/week.' },
  '-6': { label: 'Frigid', celsius: '~-35\u00b0C', effect: 'Speed halved. Hypothermia risk (Death save). Cannot rest without fire + clothing. 10% disease/week.' },
  '-5': { label: 'Frigid', celsius: '~-25\u00b0C', effect: 'Speed halved. Hypothermia risk (Death save). Cannot rest without fire + clothing. 10% disease/week.' },
  '-4': { label: 'Frigid', celsius: '~-22\u00b0C', effect: 'Speed halved. Hypothermia risk (Death save). Cannot rest without fire + clothing. 10% disease/week.' },
  '-3': { label: 'Cold', celsius: '~-5\u00b0C a -10\u00b0C', effect: 'Cannot rest without fire or blankets. 5% disease/week.' },
  '-2': { label: 'Cold', celsius: '~0\u00b0C a 5\u00b0C', effect: 'Cannot rest without fire or blankets. 5% disease/week.' },
  '-1': { label: 'Cool', celsius: '~10\u00b0C a 15\u00b0C', effect: 'No special effects.' },
  '0': { label: 'Mild', celsius: '~15\u00b0C a 20\u00b0C', effect: 'No special effects.' },
  '1': { label: 'Mild', celsius: '~18\u00b0C a 22\u00b0C', effect: 'No special effects.' },
  '2': { label: 'Warm', celsius: '~22\u00b0C a 28\u00b0C', effect: 'No special effects.' },
  '3': { label: 'Warm', celsius: '~25\u00b0C a 30\u00b0C', effect: 'No special effects.' },
  '4': { label: 'Hot', celsius: '~32\u00b0C a 38\u00b0C', effect: 'Extra water needed. Risk of heat exhaustion without shade/rest.' },
  '5': { label: 'Hot', celsius: '~35\u00b0C a 40\u00b0C', effect: 'Extra water needed. Risk of heat exhaustion without shade/rest.' },
  '6': { label: 'Scorching', celsius: '~42\u00b0C a 48\u00b0C', effect: 'Double water consumption. Heat exhaustion (Death save) without shade. Speed halved in armor.' },
  '7': { label: 'Scorching', celsius: '50\u00b0C+', effect: 'Double water consumption. Heat exhaustion (Death save) without shade. Speed halved in armor.' },
}

const PRECIP_TABLE: Record<string, { label: string; es: string; effect: string }> = {
  '-5': { label: 'Sunbaked', es: 'Sol abrasador, seco total', effect: 'Bone dry. Fire risk in grasslands.' },
  '-4': { label: 'Dry', es: 'Seco, sin nubes', effect: 'No rain. Water sources may be low.' },
  '-3': { label: 'Dry', es: 'Seco y despejado', effect: 'No rain.' },
  '-2': { label: 'Fair', es: 'Cielo limpio', effect: 'Clear skies.' },
  '-1': { label: 'Fair', es: 'Mayormente despejado', effect: 'Mostly clear.' },
  '0': { label: 'Overcast', es: 'Nublado, sin lluvia', effect: 'Cloudy but no rain.' },
  '1': { label: 'Light Rain', es: 'Llovizna suave', effect: 'Drizzle. No mechanical effect.' },
  '2': { label: 'Rain', es: 'Lluvia constante', effect: 'Missile fire -1. Tracking +1 bonus.' },
  '3': { label: 'Heavy Rain', es: 'Lluvia fuerte, barro', effect: 'Missile fire -2. Visibility halved. Mud slows movement.' },
  '4': { label: 'Downpour', es: 'Diluvio, inundaciones', effect: 'Missile fire -4. Visibility 30ft. Rivers may flood. Speed halved.' },
  '5': { label: 'Storm', es: 'Tormenta violenta', effect: 'No missile fire. Visibility 10ft. Flash floods. Cannot travel safely.' },
}

const WIND_TABLE: Record<string, { label: string; es: string; effect: string }> = {
  '0': { label: 'Still', es: 'Calmo, sin viento', effect: 'No wind.' },
  '1': { label: 'Light Breeze', es: 'Brisa suave', effect: 'No effect.' },
  '2': { label: 'Moderate', es: 'Viento moderado', effect: 'Sailing speed normal.' },
  '3': { label: 'Strong', es: 'Viento fuerte', effect: 'Missile fire -1 at long range. Sailing speed +50%.' },
  '4': { label: 'Gale', es: 'Vendaval, rachas fuertes', effect: 'Missile fire -2. Small fires extinguished. Sailing dangerous.' },
  '5': { label: 'Storm', es: 'Huracan, viento destructor', effect: 'No missile fire. Cannot light fires. Sailing impossible. Tents destroyed.' },
}

function roll2d6(): number {
  return Math.floor(Math.random() * 6) + 1 + Math.floor(Math.random() * 6) + 1
}

function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)) }

function getEntry<T>(table: Record<string, T>, key: number): T {
  if (String(key) in table) return table[String(key)]
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b)
  const clamped = clamp(key, keys[0], keys[keys.length - 1])
  return table[String(clamped)]
}

interface WeatherResult {
  temp: { label: string; celsius: string; effect: string; mod: number }
  precip: { label: string; es: string; effect: string; mod: number }
  wind: { label: string; es: string; effect: string; mod: number }
  rolls: { base: number; tempMod: number; precipMod: number; windMod: number }
}

type TimeOfDay = 'Day' | 'Night'

export function WeatherGenerator({ dark }: Props) {
  const [season, setSeason] = useState<typeof SEASONS[number]>('Spring')
  const [biomeIdx, setBiomeIdx] = useState(0)
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('Day')
  const [result, setResult] = useState<WeatherResult | null>(null)

  const biome = BIOMES[biomeIdx]

  const generate = () => {
    const baseRoll = roll2d6()
    const s = biome.seasonal[season]

    // Night is colder: -2 to temp modifier
    const nightMod = timeOfDay === 'Night' ? -2 : 0
    const tempMod = baseRoll + s.t + nightMod
    const precipMod = baseRoll + s.p
    const windMod = baseRoll + s.w - 5

    const temp = getEntry(TEMP_TABLE, clamp(tempMod - 7, -7, 7))
    const precip = getEntry(PRECIP_TABLE, clamp(precipMod - 7, -5, 5))
    const wind = getEntry(WIND_TABLE, clamp(windMod, 0, 5))

    setResult({
      temp: { ...temp, mod: tempMod },
      precip: { ...precip, mod: precipMod },
      wind: { ...wind, mod: windMod },
      rolls: { base: baseRoll, tempMod, precipMod, windMod },
    })
  }

  const bg = dark ? 'bg-[#242019]' : 'bg-white'
  const border = dark ? 'border-[#3d3428]' : 'border-[#c4a882]'
  const text = dark ? 'text-[#e8e0d4]' : 'text-[#2c2416]'
  const muted = dark ? 'text-gray-400' : 'text-[#6b5d4d]'
  const btnActive = 'bg-[#15803d] text-white'
  const btnInactive = dark ? 'bg-[#2a2520] text-gray-300' : 'bg-[#f0e8d8] text-[#6b5d4d]'

  return (
    <div className={`flex-1 overflow-y-auto scroll-touch px-4 py-4 ${text}`}>
      {/* Season */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>SEASON</label>
      <div className="flex gap-2 mb-5">
        {SEASONS.map(s => (
          <button key={s} onClick={() => setSeason(s)}
            className={`flex-1 py-3 rounded-xl font-bold text-base transition-colors ${season === s ? btnActive : btnInactive}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Biome */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>BIOME</label>
      <div className="flex flex-wrap gap-2 mb-5">
        {BIOMES.map((b, i) => (
          <button key={b.id} onClick={() => setBiomeIdx(i)}
            className={`px-4 py-3 rounded-xl font-bold text-base transition-colors ${biomeIdx === i ? btnActive : btnInactive}`}>
            {b.label}
          </button>
        ))}
      </div>

      {/* Time of Day */}
      <label className={`block text-sm font-bold mb-2 ${muted}`}>TIME OF DAY</label>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTimeOfDay('Day')}
          className={`flex-1 py-3 rounded-xl font-bold text-base transition-colors ${timeOfDay === 'Day' ? 'bg-[#d97706] text-white' : btnInactive}`}>
          Day
        </button>
        <button onClick={() => setTimeOfDay('Night')}
          className={`flex-1 py-3 rounded-xl font-bold text-base transition-colors ${timeOfDay === 'Night' ? 'bg-[#1e3a5f] text-white' : btnInactive}`}>
          Night (-2 temp)
        </button>
      </div>

      {/* Generate button */}
      <button onClick={generate}
        className="w-full py-4 rounded-2xl bg-[#15803d] text-white font-bold text-xl active:scale-95 transition-transform shadow-lg mb-6">
        GENERATE WEATHER
      </button>

      {/* Result */}
      {result && (
        <div className={`rounded-2xl border-2 ${border} ${bg} p-5 space-y-4`}>
          <h3 className="text-lg font-bold text-center mb-4">Today's Weather</h3>

          {/* Temperature */}
          <div className={`rounded-xl p-4 ${dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'}`}>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">🌡️</span>
              <span className="text-2xl font-bold">{result.temp.label}</span>
            </div>
            <p className="text-lg font-semibold mb-1">{result.temp.celsius}</p>
            <p className={`text-base ${muted}`}>{result.temp.effect}</p>
          </div>

          {/* Precipitation */}
          <div className={`rounded-xl p-4 ${dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'}`}>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">🌧️</span>
              <span className="text-2xl font-bold">{result.precip.label}</span>
            </div>
            <p className="text-lg font-semibold mb-1">{result.precip.es}</p>
            <p className={`text-base ${muted}`}>{result.precip.effect}</p>
          </div>

          {/* Wind */}
          <div className={`rounded-xl p-4 ${dark ? 'bg-[#1a1714]' : 'bg-[#fff8ee]'}`}>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">💨</span>
              <span className="text-2xl font-bold">{result.wind.label}</span>
            </div>
            <p className="text-lg font-semibold mb-1">{result.wind.es}</p>
            <p className={`text-base ${muted}`}>{result.wind.effect}</p>
          </div>

          {/* Dice details (small, for the curious) */}
          <p className={`text-xs text-center ${muted}`}>
            Base 2d6: {result.rolls.base} | T{result.rolls.tempMod >= 0 ? '+' : ''}{result.rolls.tempMod} P{result.rolls.precipMod >= 0 ? '+' : ''}{result.rolls.precipMod} W{result.rolls.windMod >= 0 ? '+' : ''}{result.rolls.windMod}
          </p>

          <button onClick={generate}
            className="w-full py-3 rounded-xl bg-[#15803d] text-white font-bold text-lg active:scale-95 transition-transform">
            ROLL AGAIN
          </button>
        </div>
      )}
    </div>
  )
}
