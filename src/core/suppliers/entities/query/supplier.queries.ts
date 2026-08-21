import type { SupplierKind } from '@/core/suppliers/entities/view/supplier.view'

/** Contrato de listado. Coincide con `PaginationQuery` del núcleo compartido. */
export interface GetSuppliersQuery {
  search?: string
  page?: number
  perPage?: number
  /** Sin valor el backend devuelve personas y empresas. */
  kind?: SupplierKind
}

export interface GetSupplierQuery {
  id: number
}
