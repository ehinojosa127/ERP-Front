/**
 * Definición centralizada de rutas. Ningún componente escribe paths a mano:
 * siempre se navega con `ROUTES.<MODULO>.<ACCION>.NAME`.
 */
export const ROUTES = {
  HOME: { PATH: '/', NAME: 'home' },
  AUTH: {
    LOGIN: { PATH: '/login', NAME: 'auth.login' },
  },
  DASHBOARD: { PATH: '/dashboard', NAME: 'dashboard' },
  USERS: {
    LIST: { PATH: '/users', NAME: 'users.list' },
  },
  ROLES: {
    LIST: { PATH: '/roles', NAME: 'roles.list' },
  },
  CUSTOMERS: {
    LIST: { PATH: '/customers', NAME: 'customers.list' },
  },
  SUPPLIERS: {
    LIST: { PATH: '/suppliers', NAME: 'suppliers.list' },
  },
  ORDERS: {
    LIST: { PATH: '/orders', NAME: 'orders.list' },
  },
  BILLING: {
    LIST: { PATH: '/billing', NAME: 'billing.list' },
  },
  INVENTORY: {
    LIST: { PATH: '/inventory', NAME: 'inventory.list' },
  },
  SETTINGS: { PATH: '/settings', NAME: 'settings' },
  NOT_FOUND: { PATH: '/:pathMatch(.*)*', NAME: 'not-found' },
} as const
