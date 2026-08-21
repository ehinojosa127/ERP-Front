export const SUPPLIER_KIND = {
  PERSON: 'person',
  COMPANY: 'company',
} as const

export type SupplierKind = (typeof SUPPLIER_KIND)[keyof typeof SUPPLIER_KIND]

export const SUPPLIER_KIND_ALL = 'all'

export type SupplierKindFilter = typeof SUPPLIER_KIND_ALL | SupplierKind

export const SUPPLIER_KIND_LABELS: Record<SupplierKind, string> = {
  [SUPPLIER_KIND.PERSON]: 'Persona',
  [SUPPLIER_KIND.COMPANY]: 'Empresa',
}

export interface SupplierResponse {
  id: number
  name: string | null
  lastname: string | null
  company_name: string | null
  ruc: string | null
  dni: string | null
  phone_number: string | null
  city: string | null
  created_at: string | null
  created_by: number | null
  created_by_username?: string | null
  updated_at: string | null
  updated_by: number | null
  updated_by_username?: string | null
}

export interface Supplier {
  id: number
  name: string | null
  lastname: string | null
  companyName: string | null
  ruc: string | null
  dni: string | null
  phoneNumber: string | null
  city: string | null
  createdAt: string | null
  createdBy: number | null
  createdByUsername: string | null
  updatedAt: string | null
  updatedBy: number | null
  updatedByUsername: string | null
}

function hasText(value: string | null): boolean {
  return Boolean(value && value.trim().length > 0)
}

export function toSupplier(response: SupplierResponse): Supplier {
  return {
    id: response.id,
    name: response.name,
    lastname: response.lastname,
    companyName: response.company_name,
    ruc: response.ruc,
    dni: response.dni,
    phoneNumber: response.phone_number,
    city: response.city,
    createdAt: response.created_at,
    createdBy: response.created_by,
    createdByUsername: response.created_by_username ?? null,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
    updatedByUsername: response.updated_by_username ?? null,
  }
}

export function resolveSupplierKind(supplier: Supplier): SupplierKind {
  return hasText(supplier.companyName) || hasText(supplier.ruc)
    ? SUPPLIER_KIND.COMPANY
    : SUPPLIER_KIND.PERSON
}

export function supplierDisplayName(supplier: Supplier): string {
  if (resolveSupplierKind(supplier) === SUPPLIER_KIND.COMPANY) {
    return supplier.companyName?.trim() ?? ''
  }

  return [supplier.name, supplier.lastname]
    .filter((part): part is string => hasText(part))
    .map((part) => part.trim())
    .join(' ')
}
