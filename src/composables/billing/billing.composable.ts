import { ref } from 'vue'
import {
  BillingService,
  type BillingListQuery,
} from '@/core/billing/services/billing.service'
import type {
  BillingDocument,
  OrderBillingInfo,
} from '@/core/billing/entities/view/billing.view'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import { DEFAULT_PAGE_SIZE, FIRST_PAGE } from '@/core/shared/constants/pagination.constant'
import { normalizeError } from '@/utils/error-normalizer.util'

export function billing() {
  const service = BillingService.getInstance()
  const documents = ref<BillingDocument[]>([])
  const selectedDocument = ref<BillingDocument | null>(null)
  const orderBilling = ref<OrderBillingInfo | null>(null)
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const errorMessage = ref('')
  const currentPage = ref(FIRST_PAGE)
  const totalPages = ref(1)
  const totalItems = ref(0)
  const searchTerm = ref('')

  async function fetchDocuments(query: BillingListQuery = {}): Promise<void> {
    status.value = 'loading'
    errorMessage.value = ''

    try {
      const result: PaginatedResult<BillingDocument> = await service.list({
        search: query.search ?? searchTerm.value,
        page: query.page ?? currentPage.value,
        perPage: query.perPage ?? DEFAULT_PAGE_SIZE,
        documentType: query.documentType,
        documentStatus: query.documentStatus,
        sunatStatus: query.sunatStatus,
        series: query.series,
        dateFrom: query.dateFrom,
        dateTo: query.dateTo,
        minTotal: query.minTotal,
        maxTotal: query.maxTotal,
        externalReference: query.externalReference,
      })

      documents.value = result.items
      currentPage.value = result.page
      totalPages.value = result.pageCount
      totalItems.value = result.total
      status.value = 'success'
    } catch (error) {
      status.value = 'error'
      errorMessage.value = normalizeError(error).message
    }
  }

  async function loadDocument(id: string): Promise<void> {
    selectedDocument.value = await service.getDocument(id)
  }

  async function loadOrderBilling(orderId: number): Promise<void> {
    orderBilling.value = await service.getOrderBilling(orderId)
  }

  function setPage(page: number): void {
    currentPage.value = page
  }

  return {
    documents,
    selectedDocument,
    orderBilling,
    status,
    errorMessage,
    currentPage,
    totalPages,
    totalItems,
    searchTerm,
    fetchDocuments,
    setPage,
    loadDocument,
    loadOrderBilling,
    service,
  }
}
