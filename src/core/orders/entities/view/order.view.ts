import {
  toCustomer,
  type Customer,
  type CustomerResponse,
} from '@/core/customers/entities/view/customer.view'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'
import {
  PAYMENT_STATUS,
  type PaymentStatus,
} from '@/core/shared/enums/payment-status.enum'
import type { FulfillmentType } from '@/core/shared/enums/fulfillment-type.enum'
import type { OrderStatus } from '@/core/shared/enums/order-status.enum'
import type { ShipmentStatus } from '@/core/shared/enums/shipment-status.enum'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'

export interface OrderDetailResponse {
  id: number
  order_id: number
  product_id: number | null
  product_name: string
  display_name?: string
  quantity: number
  unit_price: string | number
  subtotal?: string | number
  observations: string | null
  fulfillment_type: FulfillmentType
  supplier_id: number | null
  product?: ProductResponse | null
  supplier?: SupplierResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'

export interface OrderPaymentResponse {
  id: number
  amount: string | number
  concept?: string | null
  payment_method: PaymentMethod
  payment_date: string
  operation_number: string | null
  receipt_file_name: string | null
  has_receipt?: boolean
  billing_emission_status?: string | null
  billing_reference?: {
    id: number
    document_kind?: string | null
    billing_document_id?: string | null
    series?: string | null
    number?: number | null
    full_number?: string | null
  } | null
  order_id: number
  created_at: string | null
  /** FK numérico o usuario anidado cuando se carga la relación `createdBy`. */
  created_by: number | { id: number; username: string } | null
  updated_at: string | null
  updated_by: number | null
}

export interface ShipmentResponse {
  id: number
  agency: string
  shipment_date: string
  delivery_date: string | null
  shipping_key: string
  destination: string
  status: ShipmentStatus
  agency_destination: string
  receipt_file_name?: string | null
  receipt_file_mime?: string | null
  has_receipt?: boolean
  order_id: number
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface OrderResponse {
  id: number
  order_number: string
  observations: string | null
  status: OrderStatus
  order_date: string
  customer_id: number
  total_amount?: string | number
  paid_amount?: string | number
  remaining_amount?: string | number
  payment_status?: PaymentStatus
  customer?: CustomerResponse | null
  details?: OrderDetailResponse[] | null
  payments?: OrderPaymentResponse[] | null
  shipment?: ShipmentResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface OrderDetail {
  id: number
  orderId: number
  productId: number | null
  productName: string
  displayName: string
  quantity: number
  unitPrice: number
  subtotal: number
  observations: string | null
  fulfillmentType: FulfillmentType
  supplierId: number | null
  product: Product | null
  supplier: Supplier | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export interface OrderPayment {
  id: number
  amount: number
  concept: string | null
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber: string | null
  receiptFileName: string | null
  hasReceipt: boolean
  billingEmissionStatus: string | null
  billingDocumentId: string | null
  billingFullNumber: string | null
  billingDocumentKind: string | null
  orderId: number
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
  createdByUsername: string | null
}

export interface Shipment {
  id: number
  agency: string
  shipmentDate: string
  deliveryDate: string | null
  shippingKey: string
  destination: string
  status: ShipmentStatus
  agencyDestination: string
  receiptFileName: string | null
  hasReceipt: boolean
  orderId: number
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export interface Order {
  id: number
  orderNumber: string
  observations: string | null
  status: OrderStatus
  orderDate: string
  customerId: number
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  paymentStatus: PaymentStatus
  customer: Customer | null
  details: OrderDetail[]
  payments: OrderPayment[]
  shipment: Shipment | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export function toOrderDetail(response: OrderDetailResponse): OrderDetail {
  const unitPrice = Number(response.unit_price)
  const quantity = Number(response.quantity)
  const product = response.product ? toProduct(response.product) : null
  const displayName =
    response.display_name ?? product?.name ?? response.product_name

  return {
    id: response.id,
    orderId: response.order_id,
    productId: response.product_id,
    productName: response.product_name,
    displayName,
    quantity,
    unitPrice,
    subtotal:
      response.subtotal !== undefined && response.subtotal !== null
        ? Number(response.subtotal)
        : quantity * unitPrice,
    observations: response.observations,
    fulfillmentType: response.fulfillment_type,
    supplierId: response.supplier_id,
    product,
    supplier: response.supplier ? toSupplier(response.supplier) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}

export function toOrderPayment(response: OrderPaymentResponse): OrderPayment {
  const createdBy = response.created_by
  const createdById =
    typeof createdBy === 'object' && createdBy !== null
      ? createdBy.id
      : createdBy
  const createdByUsername =
    typeof createdBy === 'object' && createdBy !== null
      ? createdBy.username
      : null

  return {
    id: response.id,
    amount: Number(response.amount),
    concept: response.concept ?? null,
    paymentMethod: response.payment_method,
    paymentDate: response.payment_date,
    operationNumber: response.operation_number,
    receiptFileName: response.receipt_file_name,
    hasReceipt: Boolean(
      response.has_receipt ?? response.receipt_file_name,
    ),
    billingEmissionStatus: response.billing_emission_status ?? null,
    billingDocumentId:
      response.billing_reference?.billing_document_id ?? null,
    billingFullNumber: response.billing_reference?.full_number ?? null,
    billingDocumentKind: response.billing_reference?.document_kind ?? null,
    orderId: response.order_id,
    createdAt: response.created_at,
    createdBy: createdById,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
    createdByUsername,
  }
}

export function toShipment(response: ShipmentResponse): Shipment {
  return {
    id: response.id,
    agency: response.agency,
    shipmentDate: response.shipment_date,
    deliveryDate: response.delivery_date,
    shippingKey: response.shipping_key,
    destination: response.destination,
    status: response.status,
    agencyDestination: response.agency_destination,
    receiptFileName: response.receipt_file_name ?? null,
    hasReceipt: Boolean(
      response.has_receipt ?? response.receipt_file_name,
    ),
    orderId: response.order_id,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}

export function toOrder(response: OrderResponse): Order {
  const details = (response.details ?? []).map(toOrderDetail)
  const totalFromDetails = details.reduce((sum, d) => sum + d.subtotal, 0)

  return {
    id: response.id,
    orderNumber: response.order_number,
    observations: response.observations,
    status: response.status,
    orderDate: response.order_date,
    customerId: response.customer_id,
    totalAmount:
      response.total_amount !== undefined && response.total_amount !== null
        ? Number(response.total_amount)
        : totalFromDetails,
    paidAmount: Number(response.paid_amount ?? 0),
    remainingAmount: Number(response.remaining_amount ?? 0),
    paymentStatus: response.payment_status ?? PAYMENT_STATUS.UNPAID,
    customer: response.customer ? toCustomer(response.customer) : null,
    details,
    payments: (response.payments ?? []).map(toOrderPayment),
    shipment: response.shipment ? toShipment(response.shipment) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}
