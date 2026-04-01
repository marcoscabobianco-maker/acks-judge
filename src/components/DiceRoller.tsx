import { useState } from 'react'
import type { DiceResult } from '../types'

interface Props {
  isOpen: boolean
  onClose: () => void
  onRoll: (expr: string) => DiceResult | null
  history: DiceResult[]
  onClear: () => void
}

const PRESETS = [
  { label: '1d20', expr: '1d20' },
  { label: '2d6', expr: '2d6' },
  { label: '1d6', expr: '1d6' },
  { label: '1d8', expr: '1d8' },
  { label: '1d10', expr: '1d10' },
  { label: '1d12', expr: '1d12' },
  { label: '1d100', expr: '1d100' },
  { label: '3d6', expr: '3d6' },
]

export function DiceRoller({ isOpen, onClose, onRoll, history, onClear }: Props) {
  const [customExpr, setCustomExpr] = useState('')
  const [lastResult, setLastResult] = useState<DiceResult | null>(null)
  const [animate, setAnimate] = useState(false)

  if (!isOpen) return null

  const handleRoll = (expr: string) => {
    setAnimate(true)
    setTimeout(() => setAnimate(false), 300)
    const result = onRoll(expr)
    if (result) setLastResult(result)
  }

  const handleCustom = () => {
    if (customExpr.trim()) {
      handleRoll(customExpr.trim())
      setCustomExpr('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-[var(--color-dice-bg)] rounded-t-2xl p-4 pb-8 safe-bottom max-h-[70dvh] flex flex-col">
        {/* Handle */}
        <div className="flex justify-center mb-3">
          <div className="w-10 h-1 rounded-full bg-gray-500" />
        </div>

        {/* Result display */}
        <div className="text-center mb-4">
          {lastResult ? (
            <>
              <div className={`text-5xl font-bold text-white mb-1 ${animate ? 'scale-125' : ''} transition-transform`}>
                {lastResult.total}
              </div>
              <div className="text-sm text-gray-400">
                {lastResult.expression}
                {lastResult.rolls.length > 1 && (
                  <span className="ml-1">
                    [{lastResult.rolls.join(', ')}]
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="text-2xl text-gray-500 py-3">Tap to roll</div>
          )}
        </div>

        {/* Preset buttons */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {PRESETS.map(p => (
            <button
              key={p.expr}
              onClick={() => handleRoll(p.expr)}
              className="py-3 rounded-lg bg-[var(--color-accent)] text-white font-bold text-sm active:scale-95 transition-transform"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Custom expression */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={customExpr}
            onChange={e => setCustomExpr(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCustom()}
            placeholder="Custom: 2d8+3"
            className="flex-1 px-3 py-2 rounded-lg bg-white/10 text-white placeholder-gray-500 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          />
          <button
            onClick={handleCustom}
            className="px-4 py-2 rounded-lg bg-[var(--color-accent)] text-white font-bold text-sm active:scale-95"
          >
            Roll
          </button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="flex-1 overflow-y-auto scroll-touch">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500 uppercase tracking-wider">History</span>
              <button onClick={onClear} className="text-xs text-gray-500 hover:text-gray-300">
                Clear
              </button>
            </div>
            <div className="space-y-1">
              {history.slice(0, 15).map((r, i) => (
                <div key={r.timestamp + i} className="flex justify-between text-sm text-gray-400 py-1 border-b border-white/5">
                  <span>{r.expression}</span>
                  <span className="font-mono font-bold text-white">{r.total}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
