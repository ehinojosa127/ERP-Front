const CURRENCY_FORMATTER = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(value: number | string | null | undefined): string {
  const amount = typeof value === 'string' ? Number(value) : value

  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '—'
  }

  return CURRENCY_FORMATTER.format(amount)
}
