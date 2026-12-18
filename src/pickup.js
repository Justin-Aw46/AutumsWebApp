export function singaporeDate(now = new Date()) {
  return new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

// Convert the customer's DD/MM/YYYY entry to a PostgreSQL date.
export function pickupDateValue(value, now = new Date()) {
  if (typeof value !== 'string') return null
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim())
  if (!match) return null
  const [, day, month, year] = match
  const iso = `${year}-${month}-${day}`
  const date = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return null
  if (iso < singaporeDate(now) || date.getUTCDay() === 1) return null
  return iso
}

export function formatPickupDate(iso) {
  if (typeof iso !== 'string') return ''
  const [year, month, day] = iso.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}
