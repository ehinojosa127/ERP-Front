import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import { resolveApiBaseUrl } from '@/core/shared/utils/api-base-url.util'
import {
  toBillingDocument,
  toOrderBillingInfo,
  type BillingCapabilityOption,
  type BillingDocument,
  type OrderBillingInfo,
} from '@/core/billing/entities/view/billing.view'
import {
  toBillingPdfTemplateOption,
  type BillingPdfTemplateOption,
} from '@/core/billing/entities/view/pdf-template.view'

export interface BillingListQuery {
  search?: string
  page?: number
  perPage?: number
  documentType?: string
  documentStatus?: string
  sunatStatus?: string
  series?: string
  dateFrom?: string
  dateTo?: string
  minTotal?: number
  maxTotal?: number
  externalReference?: string
}

export class BillingService extends SingletonBase {
  async list(query: BillingListQuery): Promise<PaginatedResult<BillingDocument>> {
    const response = await httpAdapter.get<
      ApiEnvelope<LaravelPaginator<Record<string, unknown>>>
    >(API_ENDPOINTS.BILLING.BASE, {
      params: {
        search: query.search,
        page: query.page,
        per_page: query.perPage,
        document_type: query.documentType,
        document_status: query.documentStatus,
        sunat_status: query.sunatStatus,
        series: query.series,
        date_from: query.dateFrom,
        date_to: query.dateTo,
        min_total: query.minTotal,
        max_total: query.maxTotal,
        external_reference: query.externalReference,
      },
    })

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map((item) => toBillingDocument(item)),
    }
  }

  async getDocument(id: string): Promise<BillingDocument> {
    const response = await httpAdapter.get<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.BILLING.BY_ID(id),
    )

    return toBillingDocument(response.data)
  }

  async getOrderBilling(orderId: number): Promise<OrderBillingInfo> {
    const response = await httpAdapter.get<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.ORDERS.BILLING(orderId),
    )

    return toOrderBillingInfo(response.data)
  }

  async getOrderCapabilities(orderId: number): Promise<{
    options: BillingCapabilityOption[]
    billingAvailable: boolean
  }> {
    const response = await httpAdapter.get<
      ApiEnvelope<{
        options: BillingCapabilityOption[]
        billingAvailable: boolean
      }>
    >(API_ENDPOINTS.ORDERS.BILLING_CAPABILITIES(orderId))

    return response.data
  }

  async getIssuerCapabilities(): Promise<{
    taxRegime: string | null
    taxpayerType: string | null
    canIssueInvoice: boolean
    canIssueReceipt: boolean
  }> {
    const response = await httpAdapter.get<
      ApiEnvelope<{
        taxRegime?: string
        taxpayerType?: string
        canIssueInvoice?: boolean
        canIssueReceipt?: boolean
      }>
    >(API_ENDPOINTS.BILLING.CAPABILITIES)

    return {
      taxRegime: response.data.taxRegime ?? null,
      taxpayerType: response.data.taxpayerType ?? null,
      canIssueInvoice: response.data.canIssueInvoice !== false,
      canIssueReceipt: response.data.canIssueReceipt !== false,
    }
  }

  async issueOrderDocument(
    orderId: number,
    documentKind: string,
    series?: string,
  ): Promise<OrderBillingInfo> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.ORDERS.BILLING(orderId),
      {
        document_kind: documentKind,
        series,
      },
    )

    return toOrderBillingInfo(response.data)
  }

  async retryOrder(orderId: number): Promise<OrderBillingInfo> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.ORDERS.BILLING_RETRY(orderId),
    )

    return toOrderBillingInfo(response.data)
  }

  async retryDocument(id: string): Promise<BillingDocument> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.BILLING.RETRY(id),
    )

    return toBillingDocument(response.data)
  }

  async consultDocument(id: string): Promise<BillingDocument> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.BILLING.CONSULT(id),
    )

    return toBillingDocument(response.data)
  }

  async cancelDocument(id: string, reason: string): Promise<BillingDocument> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.BILLING.CANCEL(id),
      { reason },
    )

    return toBillingDocument(response.data)
  }

  async consultOrder(orderId: number): Promise<OrderBillingInfo> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.ORDERS.BILLING_CONSULT(orderId),
    )

    return toOrderBillingInfo(response.data)
  }

  async cancelOrder(orderId: number, reason: string): Promise<OrderBillingInfo> {
    const response = await httpAdapter.post<ApiEnvelope<Record<string, unknown>>>(
      API_ENDPOINTS.ORDERS.BILLING_CANCEL(orderId),
      { reason },
    )

    return toOrderBillingInfo(response.data)
  }

  downloadUrl(id: string, kind: 'pdf' | 'xml' | 'cdr'): string {
    return `${resolveApiBaseUrl()}${API_ENDPOINTS.BILLING.FILE(id, kind)}`
  }

  async listPdfTemplates(): Promise<BillingPdfTemplateOption[]> {
    const response = await httpAdapter.get<
      ApiEnvelope<Record<string, unknown>[]>
    >(API_ENDPOINTS.BILLING.PDF_TEMPLATES)

    const items = Array.isArray(response.data) ? response.data : []

    return items.map((item) => toBillingPdfTemplateOption(item))
  }

  async updatePdfTemplate(templateCode: string): Promise<BillingPdfTemplateOption[]> {
    const response = await httpAdapter.put<ApiEnvelope<Record<string, unknown>[]>>(
      API_ENDPOINTS.BILLING.PDF_TEMPLATE,
      { template: templateCode },
    )

    const items = Array.isArray(response.data) ? response.data : []

    return items.map((item) => toBillingPdfTemplateOption(item))
  }

  async regeneratePdf(
    id: string,
    templateType?: string,
  ): Promise<{
    documentId: string
    templateType: string
    generatedAt: string
    pdfAvailable: boolean
    fileName?: string | null
  }> {
    const response = await httpAdapter.post<
      ApiEnvelope<{
        documentId?: string
        templateType?: string
        generatedAt?: string
        pdfAvailable?: boolean
        fileName?: string | null
      }>
    >(API_ENDPOINTS.BILLING.REGENERATE_PDF(id), {
      templateType,
    })

    return {
      documentId: String(response.data.documentId ?? id),
      templateType: String(response.data.templateType ?? templateType ?? ''),
      generatedAt: String(response.data.generatedAt ?? ''),
      pdfAvailable: response.data.pdfAvailable !== false,
      fileName: response.data.fileName ?? null,
    }
  }
}
