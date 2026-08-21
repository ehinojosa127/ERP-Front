import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreatePurchaseCommand } from '@/core/purchases/entities/command/purchase.commands'
import {
  toPurchase,
  type Purchase,
  type PurchaseResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { CreatePurchasePort } from '@/core/purchases/ports/purchases.ports'

function hasDocumentData(command: CreatePurchaseCommand): boolean {
  return Boolean(
    command.documentType ||
      command.documentSeries ||
      command.documentNumber ||
      command.documentIssueDate ||
      command.documentAmount != null ||
      command.documentObservations ||
      command.documentFile,
  )
}

export class CreatePurchaseUseCase
  extends SingletonBase
  implements CreatePurchasePort
{
  async execute(command: CreatePurchaseCommand): Promise<Purchase> {
    const details = command.details.map((detail) => ({
      product_id: detail.productId,
      quantity: detail.quantity,
      unit_cost: detail.unitCost,
    }))

    if (hasDocumentData(command)) {
      const formData = new FormData()
      formData.append('supplier_id', String(command.supplierId))
      formData.append('purchase_date', command.purchaseDate)
      if (command.observations) {
        formData.append('observations', command.observations)
      }
      details.forEach((detail, index) => {
        formData.append(`details[${index}][product_id]`, String(detail.product_id))
        formData.append(`details[${index}][quantity]`, String(detail.quantity))
        formData.append(`details[${index}][unit_cost]`, String(detail.unit_cost))
      })

      if (command.documentType) {
        formData.append('document_type', command.documentType)
      }
      if (command.documentSeries) {
        formData.append('document_series', command.documentSeries)
      }
      if (command.documentNumber) {
        formData.append('document_number', command.documentNumber)
      }
      if (command.documentIssueDate) {
        formData.append('document_issue_date', command.documentIssueDate)
      }
      if (command.documentAmount != null) {
        formData.append('document_amount', String(command.documentAmount))
      }
      if (command.documentObservations) {
        formData.append('document_observations', command.documentObservations)
      }
      if (command.documentFile) {
        formData.append('document_file', command.documentFile)
      }

      const response = await httpAdapter.post<ApiEnvelope<PurchaseResponse>>(
        API_ENDPOINTS.PURCHASES.BASE,
        formData,
      )

      return toPurchase(response.data)
    }

    const response = await httpAdapter.post<ApiEnvelope<PurchaseResponse>>(
      API_ENDPOINTS.PURCHASES.BASE,
      {
        supplier_id: command.supplierId,
        purchase_date: command.purchaseDate,
        observations: command.observations,
        details,
      },
    )

    return toPurchase(response.data)
  }
}
