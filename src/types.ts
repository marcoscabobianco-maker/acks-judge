export interface Table {
  id: string
  name: string
  header: string[]
  rows: string[][]
}

export interface Section {
  id: string
  name: string
  subtitle: string
  icon: string
  group: string
  source: string
  tables: Table[]
}

export interface Group {
  id: string
  name: string
  color: string
}

export interface AppData {
  sections: Section[]
  groups: Group[]
}

export interface DiceResult {
  expression: string
  rolls: number[]
  total: number
  timestamp: number
}
