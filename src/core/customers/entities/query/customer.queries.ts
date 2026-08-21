/** Contrato de listado. Coincide con `PaginationQuery` del núcleo compartido. */
export interface GetCustomersQuery {
  search?: string
  page?: number
  perPage?: number
}

export interface GetCustomerQuery {
  id: number
}
