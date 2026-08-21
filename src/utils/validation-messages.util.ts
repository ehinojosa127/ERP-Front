/**
 * Mensajes de validación visibles al usuario. Única fuente en español para
 * formularios del frontend; los errores de Laravel llegan por la API y se
 * muestran tal cual (también en español).
 */

export const VALIDATION_MESSAGES = {
  REQUIRED: (field: string) => `${field} es obligatorio.`,
  REQUIRED_FEM: (field: string) => `${field} es obligatoria.`,
  REQUIRED_PLURAL: (field: string) => `${field} son obligatorios.`,
  EMAIL_INVALID: 'Ingresa un correo electrónico válido.',
  SELECT_REQUIRED: (field: string) => `Selecciona ${field}.`,
  MIN_LENGTH: (field: string, min: number) =>
    `${field} debe tener al menos ${min} caracteres.`,
  MAX_LENGTH: (field: string, max: number) =>
    `${field} no puede exceder ${max} caracteres.`,
  EXACT_DIGITS: (field: string, length: number) =>
    `${field} debe tener ${length} dígitos.`,
  DIGITS_ONLY: (field: string) => `${field} solo admite dígitos.`,
  DIGITS_BETWEEN: (field: string, min: number, max: number) =>
    `${field} debe tener entre ${min} y ${max} dígitos.`,
  PASSWORDS_MISMATCH: 'Las contraseñas no coinciden.',
  NUMBER_MIN: (field: string, min: number) =>
    `${field} debe ser mayor o igual a ${min}.`,
  NUMBER_GT: (field: string, min: number) =>
    `${field} debe ser mayor que ${min}.`,
  AT_LEAST_ONE: (field: string) => `Debes agregar al menos ${field}.`,
  DUPLICATE: (field: string) => `${field} ya está en la lista.`,
  EXCEEDS: (field: string, limit: string) =>
    `${field} no puede superar ${limit}.`,
} as const

/** Etiquetas de campo reutilizadas en los mensajes. */
export const FIELD_LABELS = {
  EMAIL: 'El correo',
  PASSWORD: 'La contraseña',
  USERNAME: 'El usuario',
  ROLE: 'un rol',
  NAME: 'El nombre',
  LASTNAME: 'El apellido',
  LASTNAMES: 'Los apellidos',
  DNI: 'El DNI',
  RUC: 'El RUC',
  PHONE: 'El teléfono',
  CITY: 'La ciudad',
  COMPANY_NAME: 'La razón social',
  ROLE_NAME: 'El nombre del rol',
  DESCRIPTION: 'La descripción',
  SALE_PRICE: 'El precio de venta',
  CATEGORY: 'una categoría',
  ATTRIBUTE: 'un atributo',
  VALUE: 'El valor',
  SUPPLIER: 'un proveedor',
  PURCHASE_DATE: 'La fecha de compra',
  PRODUCT: 'un producto',
  PRODUCT_NAME: 'El nombre del producto',
  QUANTITY: 'La cantidad',
  UNIT_COST: 'El costo unitario',
  UNIT_PRICE: 'El precio unitario',
  AMOUNT: 'El monto',
  PAYMENT_METHOD: 'El tipo de pago',
  PAYMENT_DATE: 'La fecha de pago',
  OPERATION_NUMBER: 'El número de operación',
  RECEIPT_FILE: 'El comprobante de pago',
  MOVEMENT_DATE: 'La fecha de ingreso',
  A_PRODUCT: 'un producto',
  CUSTOMER: 'un cliente',
  ORDER_DATE: 'La fecha del pedido',
  FULFILLMENT_TYPE: 'un tipo de cumplimiento',
  AGENCY: 'La agencia',
  SHIPMENT_DATE: 'La fecha de envío',
  SHIPPING_KEY: 'La clave de envío',
  DESTINATION: 'El destino',
  AGENCY_DESTINATION: 'La agencia destino',
  CURRENT_PASSWORD: 'La contraseña actual',
  NEW_PASSWORD: 'La nueva contraseña',
} as const
