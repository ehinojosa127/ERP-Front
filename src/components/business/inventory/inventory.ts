import {
  computed,
  defineComponent,
  ref,
  watch,
} from 'vue'

import VPageLayout from '@/components/base/layout/VPageLayout.vue'

import AttributeModule from '@/components/business/inventory/attributes/attribute.vue'
import CategoryModule from '@/components/business/inventory/categories/category.vue'
import MovementModule from '@/components/business/inventory/movements/movement.vue'
import ProductModule from '@/components/business/inventory/products/product.vue'
import PurchaseModule from '@/components/business/inventory/purchases/purchase.vue'

import { permissions } from '@/composables/auth/permissions.composable'

import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import type { PermissionRequirement } from '@/utils/permission.util'

export const INVENTORY_TAB = {
  PRODUCTS: 'products',
  CATEGORIES: 'categories',
  ATTRIBUTES: 'attributes',
  PURCHASES: 'purchases',
  MOVEMENTS: 'movements',
} as const

export type InventoryTab = (typeof INVENTORY_TAB)[keyof typeof INVENTORY_TAB]

interface InventoryTabOption {
  id: InventoryTab
  label: string
  permission: PermissionRequirement
}

const TAB_OPTIONS: readonly InventoryTabOption[] = [
  {
    id: INVENTORY_TAB.PRODUCTS,
    label: 'Productos',
    permission: PERMISSION_REQUIREMENTS.PRODUCTS_VIEW,
  },
  {
    id: INVENTORY_TAB.CATEGORIES,
    label: 'Categorías',
    permission: PERMISSION_REQUIREMENTS.CATEGORIES_VIEW,
  },
  {
    id: INVENTORY_TAB.ATTRIBUTES,
    label: 'Atributos',
    permission: PERMISSION_REQUIREMENTS.ATTRIBUTES_VIEW,
  },
  {
    id: INVENTORY_TAB.PURCHASES,
    label: 'Compras',
    permission: PERMISSION_REQUIREMENTS.PURCHASES_VIEW,
  },
  {
    id: INVENTORY_TAB.MOVEMENTS,
    label: 'Kardex',
    permission: PERMISSION_REQUIREMENTS.MOVEMENTS_VIEW,
  },
]

export default defineComponent({
  name: 'Inventory',

  components: {
    VPageLayout,
    AttributeModule,
    CategoryModule,
    MovementModule,
    ProductModule,
    PurchaseModule,
  },

  setup() {
    const { hasPermissions } = permissions()
    const activeTab = ref<InventoryTab>(INVENTORY_TAB.PRODUCTS)

    const tabs = computed(() =>
      TAB_OPTIONS.filter((tab) => hasPermissions(tab.permission)),
    )

    watch(
      tabs,
      (available) => {
        if (available.length === 0) {
          return
        }

        if (!available.some((tab) => tab.id === activeTab.value)) {
          activeTab.value = available[0].id
        }
      },
      { immediate: true },
    )

    function isActive(tab: InventoryTab): boolean {
      return activeTab.value === tab
    }

    function selectTab(tab: InventoryTab): void {
      activeTab.value = tab
    }

    return {
      activeTab,
      tabs,
      INVENTORY_TAB,
      isActive,
      selectTab,
    }
  },
})
