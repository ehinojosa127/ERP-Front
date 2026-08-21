/** Contrato de listado. Coincide con `PaginationQuery` del núcleo compartido. */
export interface GetRolesQuery {
  search?: string
  page?: number
  perPage?: number
}
