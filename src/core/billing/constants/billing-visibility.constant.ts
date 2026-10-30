/**
 * OCULTO_FACTURACION_ELECTRONICA: ocultación temporal exclusiva del frontend.
 * Cambiar a true para volver a mostrar comprobantes electrónicos y opciones SUNAT.
 * Se conservan servicios, contratos, permisos y manejadores para su reactivación.
 * Buscar OCULTO_FACTURACION_ELECTRONICA para localizar los puntos de presentación.
 */
export const SHOW_ELECTRONIC_BILLING: boolean = false

export function isVisibleBillingKind(kind: string): boolean {
  return SHOW_ELECTRONIC_BILLING || kind === 'sales_note'
}
