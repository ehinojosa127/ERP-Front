import {
  PAYMENT_STATUS,
  type PaymentStatus,
} from '@/core/shared/enums/payment-status.enum'
import type { PurchaseStatus } from '@/core/shared/enums/purchase-status.enum'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'

export interface PurchaseDetailResponse {
  id: number
  purchase_id: number
  product_id: number
  quantity: number
  unit_cost: string | number
  product?: ProductResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'

export interface PurchasePaymentResponse {
  id: number
  amount: string | number
  payment_method: PaymentMethod
  payment_date: string
  operation_number: string | null
  receipt_file_name: string | null
  has_receipt?: boolean
  purchase_id: number
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface PurchaseDocumentResponse {
  id: number
  document_type: string | null
  series: string | null
  number: string | null
  issue_date: string | null
  amount: string | number | null
  file_name: string | null
  file_mime: string | null
  observations: string | null
}

export interface PurchaseResponse {
  id: number
  purchase_number: string
  total_amount: string | number
  observations: string | null
  status: PurchaseStatus
  purchase_date: string
  supplier_id: number
  paid_amount?: string | number
  remaining_amount?: string | number
  payment_status?: PaymentStatus
  supplier?: SupplierResponse | null
  details?: PurchaseDetailResponse[] | null
  payments?: PurchasePaymentResponse[] | null
  document?: PurchaseDocumentResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface PurchaseDetail {
  id: number
  purchaseId: number
  productId: number
  quantity: number
  unitCost: number
  product: Product | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export interface PurchasePayment {
  id: number
  amount: number
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber: string | null
  receiptFileName: string | null
  hasReceipt: boolean
  purchaseId: number
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export interface PurchaseDocument {
  id: number
  documentType: string | null
  series: string | null
  number: string | null
  issueDate: string | null
  amount: number | null
  fileName: string | null
  fileMime: string | null
  observations: string | null
  hasFile: boolean
}

export interface Purchase {
  id: number
  purchaseNumber: string
  totalAmount: number
  observations: string | null
  status: PurchaseStatus
  purchaseDate: string
  supplierId: number
  paidAmount: number
  remainingAmount: number
  paymentStatus: PaymentStatus
  supplier: Supplier | null
  details: PurchaseDetail[]
  payments: PurchasePayment[]
  document: PurchaseDocument | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export function toPurchaseDetail(
  response: PurchaseDetailResponse,
): PurchaseDetail {
  return {
    id: response.id,
    purchaseId: response.purchase_id,
    productId: response.product_id,
    quantity: Number(response.quantity),
    unitCost: Number(response.unit_cost),
    product: response.product ? toProduct(response.product) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}

export function toPurchasePayment(
  response: PurchasePaymentResponse,
): PurchasePayment {
  return {
    id: response.id,
    amount: Number(response.amount),
    paymentMethod: response.payment_method,
    paymentDate: response.payment_date,
    operationNumber: response.operation_number,
    receiptFileName: response.receipt_file_name,
    hasReceipt: Boolean(
      response.has_receipt ?? response.receipt_file_name,
    ),
    purchaseId: response.purchase_id,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}

export function toPurchaseDocument(
  response: PurchaseDocumentResponse,
): PurchaseDocument {
  return {
    id: response.id,
    documentType: response.document_type,
    series: response.series,
    number: response.number,
    issueDate: response.issue_date,
    amount:
      response.amount !== undefined && response.amount !== null
        ? Number(response.amount)
        : null,
    fileName: response.file_name,
    fileMime: response.file_mime,
    observations: response.observations,
    hasFile: Boolean(response.file_name),
  }
}

export function toPurchase(response: PurchaseResponse): Purchase {
  const totalAmount = Number(response.total_amount)
  const paidAmount = Number(response.paid_amount ?? 0)
  const remainingAmount =
    response.remaining_amount !== undefined
      ? Number(response.remaining_amount)
      : Math.max(0, totalAmount - paidAmount)

  return {
    id: response.id,
    purchaseNumber: response.purchase_number,
    totalAmount,
    observations: response.observations,
    status: response.status,
    purchaseDate: response.purchase_date,
    supplierId: response.supplier_id,
    paidAmount,
    remainingAmount,
    paymentStatus: response.payment_status ?? PAYMENT_STATUS.UNPAID,
    supplier: response.supplier ? toSupplier(response.supplier) : null,
    details: (response.details ?? []).map(toPurchaseDetail),
    payments: (response.payments ?? []).map(toPurchasePayment),
    document: response.document ? toPurchaseDocument(response.document) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}
