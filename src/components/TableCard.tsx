import { useState } from 'react'
import type { Table } from '../types'

interface Props {
  table: Table
  defaultOpen?: boolean
  accentColor?: string
  dark?: boolean
}

export function TableCard({ table, defaultOpen = false, accentColor = '#8b4513', dark }: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  const cardBg = dark ? 'bg-[#242019] border-[#3d3428]' : 'bg-white border-[var(--color-border)]'
  const hoverBg = dark ? 'hover:bg-[#2a2520] active:bg-[#2a2520]' : 'hover:bg-[var(--color-highlight)] active:bg-[var(--color-highlight)]'
  const textColor = dark ? 'text-[#e8e0d4]' : 'text-[var(--color-ink)]'
  const altRow = dark ? 'bg-[#1e1a15]' : 'bg-[var(--color-table-alt)]'
  const cellBorder = dark ? 'border-[#3d3428]' : 'border-[var(--color-border)]'

  return (
    <div className={`mb-3 rounded-lg border overflow-hidden shadow-sm ${cardBg}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-4 py-4 flex items-center justify-between text-left ${hoverBg} transition-colors`}
      >
        <span className={`font-semibold text-base leading-tight pr-2 ${textColor}`}>
          {table.name}
        </span>
        <svg
          className={`w-6 h-6 flex-shrink-0 transition-transform ${dark ? 'text-gray-500' : 'text-[var(--color-ink-light)]'} ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="overflow-x-auto scroll-touch">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                {table.header.map((h, i) => (
                  <th
                    key={i}
                    className="px-3 py-3 text-left font-bold text-white whitespace-nowrap sticky top-0 text-sm"
                    style={{ backgroundColor: accentColor }}
                  >
                    {h.split('\n').map((line, li) => (
                      <span key={li}>
                        {li > 0 && <br />}
                        {line}
                      </span>
                    ))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, ri) => (
                <tr
                  key={ri}
                  className={ri % 2 === 0 ? (dark ? 'bg-[#242019]' : 'bg-white') : altRow}
                >
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-3 py-2.5 border-t whitespace-pre-line text-sm ${cellBorder} ${textColor}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
