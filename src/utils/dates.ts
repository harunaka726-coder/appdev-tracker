/** Today as YYYY-MM-DD in local timezone */
export function todayISODate(): string {
  const d = new Date()
  return toISODate(d)
}

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Inclusive day count between two YYYY-MM-DD dates. Returns null if invalid. */
export function daysBetween(start: string, end: string): number | null {
  if (!start || !end) return null
  const a = parseISODate(start)
  const b = parseISODate(end)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null
  const diff = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24))
  return diff + 1
}

export function formatDisplayDate(value: string | null): string {
  if (!value) return '—'
  const d = parseISODate(value)
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`
}

export function monthLabel(year: number, monthIndex: number): string {
  return `${year}年${monthIndex + 1}月`
}

export function getMonthGrid(year: number, monthIndex: number): (Date | null)[] {
  const first = new Date(year, monthIndex, 1)
  const startPad = first.getDay() // 0=Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: (Date | null)[] = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, monthIndex, d))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function nowISO(): string {
  return new Date().toISOString()
}
