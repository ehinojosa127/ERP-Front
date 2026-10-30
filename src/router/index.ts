import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { registerRouterGuards } from '@/router/guards/auth.guard'
import { ROUTES } from '@/router/routes.constants'
import '@/router/router.types'

const appRoutes: RouteRecordRaw[] = [
  {
    path: ROUTES.DASHBOARD.PATH,
    name: ROUTES.DASHBOARD.NAME,
    component: () => import('@/views/dashboard/DashboardView.vue'),
    // Landing del shell: cualquier sesión autenticada puede abrir la vista.
    // La API `GET /dashboard` sigue exigiendo `dashboard.view`.
    meta: { title: 'Dashboard' },
  },
  {
    path: ROUTES.USERS.LIST.PATH,
    name: ROUTES.USERS.LIST.NAME,
    component: () => import('@/views/users/UsersView.vue'),
    meta: {
      title: 'Usuarios',
      permissions: PERMISSION_REQUIREMENTS.USERS_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.USERS_VIEW.mode,
    },
  },
  {
    path: ROUTES.ROLES.LIST.PATH,
    name: ROUTES.ROLES.LIST.NAME,
    component: () => import('@/views/roles/RolesView.vue'),
    meta: {
      title: 'Roles y permisos',
      permissions: PERMISSION_REQUIREMENTS.ROLES_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.ROLES_VIEW.mode,
    },
  },
  {
    path: ROUTES.CUSTOMERS.LIST.PATH,
    name: ROUTES.CUSTOMERS.LIST.NAME,
    component: () => import('@/views/customers/CustomersView.vue'),
    meta: {
      title: 'Clientes',
      permissions: PERMISSION_REQUIREMENTS.CUSTOMERS_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.CUSTOMERS_VIEW.mode,
    },
  },
  {
    path: ROUTES.SUPPLIERS.LIST.PATH,
    name: ROUTES.SUPPLIERS.LIST.NAME,
    component: () => import('@/views/suppliers/SuppliersView.vue'),
    meta: {
      title: 'Proveedores',
      permissions: PERMISSION_REQUIREMENTS.SUPPLIERS_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.SUPPLIERS_VIEW.mode,
    },
  },
  {
    path: ROUTES.ORDERS.LIST.PATH,
    name: ROUTES.ORDERS.LIST.NAME,
    component: () => import('@/views/orders/OrdersView.vue'),
    meta: {
      title: 'Pedidos',
      permissions: PERMISSION_REQUIREMENTS.ORDERS_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.ORDERS_VIEW.mode,
    },
  },
  {
    path: ROUTES.BILLING.LIST.PATH,
    name: ROUTES.BILLING.LIST.NAME,
    component: () => import('@/views/billing/BillingView.vue'),
    meta: {
      title: 'Documentos de venta',
      permissions: PERMISSION_REQUIREMENTS.BILLING_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.BILLING_VIEW.mode,
    },
  },
  {
    path: ROUTES.INVENTORY.LIST.PATH,
    name: ROUTES.INVENTORY.LIST.NAME,
    component: () => import('@/views/inventory/InventoryView.vue'),
    meta: {
      title: 'Inventario',
      permissions: PERMISSION_REQUIREMENTS.INVENTORY_VIEW.permissions,
      mode: PERMISSION_REQUIREMENTS.INVENTORY_VIEW.mode,
    },
  },
  {
    path: ROUTES.SETTINGS.PATH,
    name: ROUTES.SETTINGS.NAME,
    component: () => import('@/views/settings/SettingsView.vue'),
    meta: { title: 'Ajustes' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.AUTH.LOGIN.PATH,
      name: ROUTES.AUTH.LOGIN.NAME,
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { isPublic: true, title: 'Iniciar sesión' },
    },
    {
      path: ROUTES.HOME.PATH,
      component: () => import('@/layouts/AppShellLayout.vue'),
      children: [
        { path: '', redirect: { name: ROUTES.DASHBOARD.NAME } },
        ...appRoutes,
      ],
    },
    {
      path: ROUTES.NOT_FOUND.PATH,
      name: ROUTES.NOT_FOUND.NAME,
      component: () => import('@/views/errors/NotFoundView.vue'),
      meta: { isPublic: true },
    },
  ],
})

registerRouterGuards(router)

export default router
