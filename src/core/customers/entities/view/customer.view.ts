export interface CustomerResponse {
  id: number
  name: string
  lastname: string
  dni: string | null
  ruc: string | null
  legal_name: string | null
  address: string | null
  phone_number: string | null
  city: string | null
  agency_destination: string | null
  created_at: string | null
  created_by: number | null
  created_by_username?: string | null
  updated_at: string | null
  updated_by: number | null
  updated_by_username?: string | null
}

export interface Customer {
  id: number
  name: string
  lastname: string
  dni: string | null
  ruc: string | null
  legalName: string | null
  address: string | null
  phoneNumber: string | null
  city: string | null
  agencyDestination: string | null
  createdAt: string | null
  createdBy: number | null
  createdByUsername: string | null
  updatedAt: string | null
  updatedBy: number | null
  updatedByUsername: string | null
}

export function toCustomer(response: CustomerResponse): Customer {
  return {
    id: response.id,
    name: response.name,
    lastname: response.lastname,
    dni: response.dni,
    ruc: response.ruc,
    legalName: response.legal_name,
    address: response.address,
    phoneNumber: response.phone_number,
    city: response.city,
    agencyDestination: response.agency_destination,
    createdAt: response.created_at,
    createdBy: response.created_by,
    createdByUsername: response.created_by_username ?? null,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
    updatedByUsername: response.updated_by_username ?? null,
  }
}

export function customerFullName(customer: Customer): string {
  return [customer.name, customer.lastname]
    .filter((part) => part.trim().length > 0)
    .join(' ')
}
