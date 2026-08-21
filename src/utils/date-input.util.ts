/**
 * Formato de fecha para inputs `type="date"` y payloads de API (YYYY-MM-DD).
 * Única fuente; no hardcodear el patrón en componentes.
 */
export const DATE_INPUT_FORMAT = 'YYYY-MM-DD'

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function toDateInputValue(
  value: string | Date | null | undefined,
): string {
  if (!value) {
    return ''
  }

  if (typeof value === 'string') {
    if (DATE_ONLY_PATTERN.test(value)) {
      return value
    }

    const parsed = new Date(value)

    if (Number.isNaN(parsed.getTime())) {
      return ''
    }

    return formatDateParts(parsed)
  }

  return formatDateParts(value)
}

export function todayDateInputValue(): string {
  return formatDateParts(new Date())
}

export function isValidDateInput(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) {
    return false
  }

  const parsed = new Date(`${value}T00:00:00`)

  return !Number.isNaN(parsed.getTime())
}

function formatDateParts(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
