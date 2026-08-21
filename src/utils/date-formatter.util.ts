const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const DATE_FORMATTER = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium' })

const EMPTY_VALUE = '—'

/** Fecha pura (YYYY-MM-DD). */
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Laravel a veces serializa casts `date` como medianoche UTC.
 * En husos negativos eso resta un día si se formatea en local.
 */
const MIDNIGHT_UTC_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T00:00:00(?:\.\d+)?(?:Z|[+-]00:00)$/

function parseLocalDateParts(year: number, month: number, day: number): Date | null {
  const localDate = new Date(year, month - 1, day)

  return Number.isNaN(localDate.getTime()) ? null : localDate
}

/** Interpreta valores de calendario sin desplazar el día por zona horaria. */
function parseCalendarDate(value: string): Date | null {
  if (DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split('-').map(Number)

    return parseLocalDateParts(year, month, day)
  }

  const midnightMatch = value.match(MIDNIGHT_UTC_PATTERN)

  if (midnightMatch) {
    const [year, month, day] = midnightMatch[1].split('-').map(Number)

    return parseLocalDateParts(year, month, day)
  }

  return null
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return EMPTY_VALUE
  }

  const parsed = new Date(value.trim())

  return Number.isNaN(parsed.getTime())
    ? EMPTY_VALUE
    : DATE_TIME_FORMATTER.format(parsed)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return EMPTY_VALUE
  }

  const trimmed = value.trim()
  const calendarDate = parseCalendarDate(trimmed)

  if (calendarDate) {
    return DATE_FORMATTER.format(calendarDate)
  }

  const parsed = new Date(trimmed)

  return Number.isNaN(parsed.getTime())
    ? EMPTY_VALUE
    : DATE_FORMATTER.format(parsed)
}

export function displayValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') {
    return EMPTY_VALUE
  }

  return String(value)
}
