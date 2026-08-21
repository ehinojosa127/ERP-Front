/**
 * Los campos de auditoría (`created_at`, `created_by`, `updated_at`,
 * `updated_by`) son propiedad del backend y nunca viajan en estos comandos.
 */
export interface CreateCustomerCommand {
  name: string
  lastname: string
  dni: string
  ruc: string | null
  legalName: string | null
  address: string | null
  phoneNumber: string
  city: string
  agencyDestination: string | null
}

export interface UpdateCustomerCommand extends CreateCustomerCommand {
  id: number
}

export interface DeleteCustomerCommand {
  id: number
}
