/** Único lugar donde viven las rutas de la API. */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    REGISTER: '/auth/register',
  },
  USERS: {
    BASE: '/users',
    BY_ID: (userId: number): string => `/users/${userId}`,
  },
  ROLES: {
    BASE: '/roles',
    /** Listado completo sin paginar para selectores. */
    CATALOG: '/roles/catalog',
    BY_ID: (roleId: number): string => `/roles/${roleId}`,
    PERMISSIONS: (roleId: number): string => `/roles/${roleId}/permissions`,
  },
  PERMISSIONS: {
    BASE: '/permissions',
  },
  CUSTOMERS: {
    BASE: '/customers',
    BY_ID: (customerId: number): string => `/customers/${customerId}`,
  },
  SUPPLIERS: {
    BASE: '/suppliers',
    BY_ID: (supplierId: number): string => `/suppliers/${supplierId}`,
  },
  CATEGORIES: {
    BASE: '/categories',
    BY_ID: (categoryId: number): string => `/categories/${categoryId}`,
  },
  ATTRIBUTES: {
    BASE: '/attributes',
    BY_ID: (attributeId: number): string => `/attributes/${attributeId}`,
  },
  PRODUCTS: {
    BASE: '/products',
    BY_ID: (productId: number): string => `/products/${productId}`,
    DETAIL: (productId: number, detailId: number): string =>
      `/products/${productId}/details/${detailId}`,
  },
  PURCHASES: {
    BASE: '/purchases',
    BY_ID: (purchaseId: number): string => `/purchases/${purchaseId}`,
    STATUS: (purchaseId: number): string => `/purchases/${purchaseId}/status`,
    PAYMENTS: (purchaseId: number): string =>
      `/purchases/${purchaseId}/payments`,
    PAYMENT_RECEIPT: (purchaseId: number, paymentId: number): string =>
      `/purchases/${purchaseId}/payments/${paymentId}/receipt`,
    DOCUMENT: (purchaseId: number): string =>
      `/purchases/${purchaseId}/document`,
    DOCUMENT_FILE: (purchaseId: number): string =>
      `/purchases/${purchaseId}/document/file`,
  },
  MOVEMENTS: {
    BASE: '/movements',
    BY_ID: (movementId: number): string => `/movements/${movementId}`,
  },
  ORDERS: {
    BASE: '/orders',
    BY_ID: (orderId: number): string => `/orders/${orderId}`,
    STATUS: (orderId: number): string => `/orders/${orderId}/status`,
    PAYMENTS: (orderId: number): string => `/orders/${orderId}/payments`,
    PAYMENT: (orderId: number, paymentId: number): string =>
      `/orders/${orderId}/payments/${paymentId}`,
    PAYMENT_RECEIPT: (orderId: number, paymentId: number): string =>
      `/orders/${orderId}/payments/${paymentId}/receipt`,
    SHIPMENT: (orderId: number): string => `/orders/${orderId}/shipment`,
    SHIPMENT_RECEIPT: (orderId: number): string =>
      `/orders/${orderId}/shipment/receipt`,
    SHIPMENT_STATUS: (orderId: number): string =>
      `/orders/${orderId}/shipment/status`,
    BILLING: (orderId: number): string => `/orders/${orderId}/billing`,
    BILLING_CAPABILITIES: (orderId: number): string =>
      `/orders/${orderId}/billing/capabilities`,
    BILLING_RETRY: (orderId: number): string =>
      `/orders/${orderId}/billing/retry`,
    BILLING_CONSULT: (orderId: number): string =>
      `/orders/${orderId}/billing/consult`,
    BILLING_CANCEL: (orderId: number): string =>
      `/orders/${orderId}/billing/cancel`,
  },
  BILLING: {
    BASE: '/billing/documents',
    CAPABILITIES: '/billing/capabilities',
    BY_ID: (id: string): string => `/billing/documents/${id}`,
    RETRY: (id: string): string => `/billing/documents/${id}/retry`,
    CONSULT: (id: string): string => `/billing/documents/${id}/consult`,
    CANCEL: (id: string): string => `/billing/documents/${id}/cancel`,
    REGENERATE_PDF: (id: string): string =>
      `/billing/documents/${id}/pdf/regenerate`,
    FILE: (id: string, kind: 'pdf' | 'xml' | 'cdr'): string =>
      `/billing/documents/${id}/${kind}`,
    PDF_TEMPLATES: '/billing/pdf-templates',
    PDF_TEMPLATE: '/billing/pdf-template',
  },
  DASHBOARD: {
    BASE: '/dashboard',
  },
  PROFILE: {
    PASSWORD: '/auth/password',
    AVATAR: '/auth/avatar',
  },
} as const

/** Endpoints que nunca deben disparar el flujo de refresh token. */
export const REFRESH_EXEMPT_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REFRESH,
]
