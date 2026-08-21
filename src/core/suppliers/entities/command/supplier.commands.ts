/**
 * El tipo de proveedor (persona / empresa) es derivado y no se envía al
 * backend. Los campos de auditoría son propiedad del backend y nunca viajan
 * en estos comandos.
 */
export interface CreateSupplierCommand {
  name: string | null
  lastname: string | null
  companyName: string | null
  ruc: string | null
  dni: string | null
  phoneNumber: string
  city: string
}

export interface UpdateSupplierCommand extends CreateSupplierCommand {
  id: number
}

export interface DeleteSupplierCommand {
  id: number
}
