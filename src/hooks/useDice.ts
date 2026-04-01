import { useState, useCallback } from 'react'
import type { DiceResult } from '../types'

function rollDice(sides: number): number {
  return Math.floor(Math.random() * sides) + 1
}

function parseDiceExpression(expr: string): { count: number; sides: number; modifier: number } | null {
  const match = expr.trim().toLowerCase().match(/^(\d+)?d(\d+)\s*([+-]\s*\d+)?$/)
  if (!match) return null
  return {
    count: parseInt(match[1] || '1'),
    sides: parseInt(match[2]),
    modifier: match[3] ? parseInt(match[3].replace(/\s/g, '')) : 0,
  }
}

export function useDice() {
  const [history, setHistory] = useState<DiceResult[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const roll = useCallback((expression: string) => {
    const parsed = parseDiceExpression(expression)
    if (!parsed) return null

    const rolls: number[] = []
    for (let i = 0; i < parsed.count; i++) {
      rolls.push(rollDice(parsed.sides))
    }
    const total = rolls.reduce((a, b) => a + b, 0) + parsed.modifier

    const result: DiceResult = {
      expression,
      rolls,
      total,
      timestamp: Date.now(),
    }

    setHistory(prev => [result, ...prev].slice(0, 50))
    return result
  }, [])

  const clearHistory = useCallback(() => setHistory([]), [])
  const toggle = useCallback(() => setIsOpen(prev => !prev), [])

  return { history, roll, clearHistory, isOpen, toggle }
}
