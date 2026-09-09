import type { RegisterPaymentPayload } from '@/core/shared/entities/payment.entity'

export function appendPaymentFormData(
  formData: FormData,
  payload: RegisterPaymentPayload,
): void {
  formData.append('amount', String(payload.amount))
  formData.append('payment_method', String(payload.paymentMethod))
  formData.append('payment_date', payload.paymentDate)

  if (payload.operationNumber?.trim()) {
    formData.append('operation_number', payload.operationNumber.trim())
  }

  if (payload.receiptFile) {
    formData.append('receipt_file', payload.receiptFile)
  }

  if (payload.concept?.trim()) {
    formData.append('concept', payload.concept.trim())
  }

  if (payload.emitDocument) {
    formData.append('emit_document', '1')
    if (payload.documentKind) {
      formData.append('document_kind', payload.documentKind)
    }
    if (payload.series?.trim()) {
      formData.append('series', payload.series.trim().toUpperCase())
    }
    formData.append(
      'payment_condition',
      payload.paymentCondition ?? 'cash',
    )
  }
}

export function buildPaymentFormData(
  payload: RegisterPaymentPayload,
): FormData {
  const formData = new FormData()
  appendPaymentFormData(formData, payload)

  return formData
}
