import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import { resolveApiBaseUrl } from '@/core/shared/utils/api-base-url.util'

const API_BASE = resolveApiBaseUrl()

export function orderPaymentReceiptUrl(
  orderId: number,
  paymentId: number,
): string {
  return `${API_BASE}${API_ENDPOINTS.ORDERS.PAYMENT_RECEIPT(orderId, paymentId)}`
}

export function orderShipmentReceiptUrl(orderId: number): string {
  return `${API_BASE}${API_ENDPOINTS.ORDERS.SHIPMENT_RECEIPT(orderId)}`
}

export function purchasePaymentReceiptUrl(
  purchaseId: number,
  paymentId: number,
): string {
  return `${API_BASE}${API_ENDPOINTS.PURCHASES.PAYMENT_RECEIPT(purchaseId, paymentId)}`
}
