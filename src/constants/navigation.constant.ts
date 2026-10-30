import type { IconName } from '@/components/base/icon/icon.catalog'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { ROUTES } from '@/router/routes.constants'
import type { PermissionRequirement } from '@/utils/permission.util'

export interface NavigationItem {
  label: string
  routeName: string
  icon: IconName
  permissions?: PermissionRequirement
}

export interface NavigationSection {
  title: string
  items: readonly NavigationItem[]
}

export const SIDEBAR_SECTIONS: readonly NavigationSection[] = [
  {
    title: 'General',
    items: [
      {
        label: 'Dashboard',
        routeName: ROUTES.DASHBOARD.NAME,
        icon: 'dashboard',
      },
    ],
  },
  {
    title: 'Administración',
    items: [
      {
        label: 'Usuarios',
        routeName: ROUTES.USERS.LIST.NAME,
        icon: 'users',
        permissions: PERMISSION_REQUIREMENTS.USERS_VIEW,
      },
      {
        label: 'Roles',
        routeName: ROUTES.ROLES.LIST.NAME,
        icon: 'roles',
        permissions: PERMISSION_REQUIREMENTS.ROLES_VIEW,
      },
    ],
  },
  {
    title: 'Operación',
    items: [
      {
        label: 'Clientes',
        routeName: ROUTES.CUSTOMERS.LIST.NAME,
        icon: 'customers',
        permissions: PERMISSION_REQUIREMENTS.CUSTOMERS_VIEW,
      },
      {
        label: 'Proveedores',
        routeName: ROUTES.SUPPLIERS.LIST.NAME,
        icon: 'suppliers',
        permissions: PERMISSION_REQUIREMENTS.SUPPLIERS_VIEW,
      },
      {
        label: 'Pedidos',
        routeName: ROUTES.ORDERS.LIST.NAME,
        icon: 'orders',
        permissions: PERMISSION_REQUIREMENTS.ORDERS_VIEW,
      },
      {
        label: 'Documentos de venta',
        routeName: ROUTES.BILLING.LIST.NAME,
        icon: 'billing',
        permissions: PERMISSION_REQUIREMENTS.BILLING_VIEW,
      },
      {
        label: 'Inventario',
        routeName: ROUTES.INVENTORY.LIST.NAME,
        icon: 'inventory',
        permissions: PERMISSION_REQUIREMENTS.INVENTORY_VIEW,
      },
    ],
  },
]
