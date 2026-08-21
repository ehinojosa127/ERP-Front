export const BILLING_DOCUMENT_KIND_LABELS: Record<string, string> = {
  sales_note: 'Nota de venta',
  invoice: 'Factura',
  receipt: 'Boleta',
  credit_note: 'Nota de crédito',
  debit_note: 'Nota de débito',
  shipping_guide: 'Guía de remisión',
}

export const BILLING_DOCUMENT_STATUS_LABELS: Record<string, string> = {
  draft: 'Borrador',
  generated: 'Generado',
  signed: 'Firmado',
  sent: 'Enviado',
  accepted: 'Aceptado',
  observed: 'Observado',
  rejected: 'Rechazado',
  failed: 'Fallido',
  cancelled: 'Anulado',
  issued: 'Emitido',
}

export const BILLING_SUNAT_STATUS_LABELS: Record<string, string> = {
  notSent: 'No enviado',
  pending: 'Pendiente',
  accepted: 'Aceptado',
  acceptedWithObservations: 'Aceptado con observaciones',
  rejected: 'Rechazado',
  inProcess: 'En proceso',
  communicationError: 'Error de comunicación',
}

export type BillingBadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

export function billingDocumentStatusBadge(
  status: string | null | undefined,
): BillingBadgeVariant {
  switch (status) {
    case 'accepted':
    case 'issued':
      return 'success'
    case 'sent':
      return 'info'
    case 'observed':
    case 'cancelled':
      return 'warning'
    case 'rejected':
    case 'failed':
      return 'danger'
    default:
      return 'default'
  }
}

export function billingSunatStatusBadge(
  status: string | null | undefined,
): BillingBadgeVariant {
  switch (status) {
    case 'accepted':
      return 'success'
    case 'pending':
    case 'inProcess':
      return 'info'
    case 'acceptedWithObservations':
      return 'warning'
    case 'rejected':
    case 'communicationError':
      return 'danger'
    default:
      return 'default'
  }
}
