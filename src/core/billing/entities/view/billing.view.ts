export type BillingDocumentKind =
  | 'sales_note'
  | 'invoice'
  | 'receipt'
  | 'credit_note'
  | 'debit_note'
  | 'shipping_guide'

export interface BillingDocumentItem {
  lineNumber: number
  code: string | null
  description: string
  quantity: number
  unitValue: number
  igvAmount: number
  total: number
}

export interface BillingDocument {
  id: string
  origin: 'sunat' | 'internal'
  internal: boolean
  documentType: string
  series: string | null
  number: number | null
  fullNumber: string | null
  orderId?: number | null
  orderNumber?: string | null
  recipientName?: string | null
  recipientDocument?: string | null
  issueDate?: string | null
  items?: BillingDocumentItem[]
  taxableAmount?: number | null
  igvAmount?: number | null
  total?: number | null
  documentStatus?: string | null
  sunatStatus?: string | null
  sunatCode?: string | null
  sunatDescription?: string | null
  canRetry?: boolean
  canCancel?: boolean
  canConsult?: boolean
  internalLabel?: string | null
  externalReference?: string | null
}

export interface BillingCapabilityOption {
  kind: BillingDocumentKind
  label: string
  internal: boolean
  enabled: boolean
  reason: string | null
}

export interface OrderBillingInfo {
  orderId: number
  orderStatus: string
  shipmentStatus?: string | null
  document?: BillingDocument | null
  salesNote?: BillingDocument | null
  warning?: string | null
  billingError?: string | null
  sunatRejected?: boolean
  sunatMessage?: string | null
  sunatCode?: string | null
}

function mapDocument(raw: Record<string, unknown>): BillingDocument {
  return {
    id: String(raw.id ?? ''),
    origin: raw.internal ? 'internal' : 'sunat',
    internal: Boolean(raw.internal),
    documentType: String(raw.document_type ?? raw.documentType ?? ''),
    series: (raw.series as string | null) ?? null,
    number: raw.number != null ? Number(raw.number) : null,
    fullNumber: (raw.full_number as string | null) ?? (raw.fullNumber as string | null) ?? null,
    orderId: raw.order_id != null ? Number(raw.order_id) : raw.orderId != null ? Number(raw.orderId) : null,
    orderNumber:
      (raw.order_number as string | null) ??
      (raw.orderNumber as string | null) ??
      (raw.external_reference as string | null) ??
      null,
    recipientName:
      (raw.recipient_name as string | null) ?? (raw.recipientName as string | null) ?? null,
    recipientDocument:
      (raw.recipient_document as string | null) ??
      (raw.recipientIdentityNumber as string | null) ??
      null,
    issueDate: (raw.issue_date as string | null) ?? (raw.issueDate as string | null) ?? null,
    items: Array.isArray(raw.items)
      ? raw.items.map((item) => {
          const row = item as Record<string, unknown>
          return {
            lineNumber: Number(row.lineNumber ?? row.line_number ?? 0),
            code: (row.code as string | null) ?? null,
            description: String(row.description ?? row.product_name ?? ''),
            quantity: Number(row.quantity ?? 0),
            unitValue: Number(
              row.unitValue ?? row.unit_value ?? row.unitPrice ?? row.unit_price ?? 0,
            ),
            igvAmount: Number(row.igvAmount ?? row.igv_amount ?? 0),
            total: Number(row.total ?? row.subtotal ?? 0),
          }
        })
      : undefined,
    taxableAmount:
      raw.taxable_amount != null
        ? Number(raw.taxable_amount)
        : raw.taxableAmount != null
          ? Number(raw.taxableAmount)
          : null,
    igvAmount:
      raw.igv_amount != null
        ? Number(raw.igv_amount)
        : raw.igvAmount != null
          ? Number(raw.igvAmount)
          : null,
    total:
      raw.total != null
        ? Number(raw.total)
        : raw.payableAmount != null
          ? Number(raw.payableAmount)
          : null,
    documentStatus:
      (raw.document_status as string | null) ?? (raw.status as string | null) ?? null,
    sunatStatus:
      (raw.sunat_status as string | null) ?? (raw.sunatStatus as string | null) ?? null,
    sunatCode:
      (raw.sunat_code as string | null) ??
      (raw.sunatResponseCode as string | null) ??
      null,
    sunatDescription:
      (raw.sunat_description as string | null) ??
      (raw.sunatDescription as string | null) ??
      null,
    canRetry: Boolean(raw.can_retry ?? raw.canRetry),
    canCancel: Boolean(raw.can_cancel ?? raw.canCancel),
    canConsult: Boolean(raw.can_consult ?? raw.canConsult),
    internalLabel: (raw.internal_label as string | null) ?? null,
    externalReference:
      (raw.external_reference as string | null) ?? (raw.externalReference as string | null) ?? null,
  }
}

export function toBillingDocument(raw: unknown): BillingDocument {
  return mapDocument((raw ?? {}) as Record<string, unknown>)
}

export function toOrderBillingInfo(raw: Record<string, unknown>): OrderBillingInfo {
  const documentRaw = raw.document as Record<string, unknown> | null | undefined
  const salesNoteRaw = raw.sales_note as Record<string, unknown> | null | undefined

  const document =
    documentRaw && !documentRaw.unavailable ? mapDocument(documentRaw) : null
  const salesNote = salesNoteRaw ? mapDocument(salesNoteRaw) : null

  return {
    orderId: Number(raw.order_id ?? raw.orderId ?? 0),
    orderStatus: String(raw.order_status ?? raw.orderStatus ?? ''),
    shipmentStatus: (raw.shipment_status as string | null) ?? null,
    document,
    salesNote,
    warning: (raw.warning as string | null) ?? null,
    billingError: (raw.billing_error as string | null) ?? null,
    sunatRejected: Boolean(raw.sunat_rejected),
    sunatMessage: (raw.sunat_message as string | null) ?? null,
    sunatCode: (raw.sunat_code as string | null) ?? null,
  }
}
