/** Fecha local en formato YYYY-MM-DD. */
export function toISODate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function yesterdayISO() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return toISODate(d)
}
