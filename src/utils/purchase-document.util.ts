import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

export function purchaseDocumentFileUrl(purchaseId: number): string {
  return `${API_BASE}${API_ENDPOINTS.PURCHASES.DOCUMENT_FILE(purchaseId)}`
}
