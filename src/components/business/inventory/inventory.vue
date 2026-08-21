<script lang="ts" src="./inventory.ts"></script>

<template>
  <VPageLayout
    title="Inventario"
    description="Productos, categorías, atributos, compras y kardex."
  >
    <div class="flex flex-col gap-6">
      <div
        class="flex flex-wrap gap-1 border-b border-border-default pb-px"
        role="tablist"
        aria-label="Secciones de inventario"
      >
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="isActive(tab.id)"
          class="rounded-t-lg px-4 py-2 text-sm font-medium transition-colors"
          :class="
            isActive(tab.id)
              ? 'border-b-2 border-accent text-accent'
              : 'text-muted hover:text-foreground'
          "
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <ProductModule v-if="activeTab === INVENTORY_TAB.PRODUCTS" />
      <CategoryModule v-else-if="activeTab === INVENTORY_TAB.CATEGORIES" />
      <AttributeModule v-else-if="activeTab === INVENTORY_TAB.ATTRIBUTES" />
      <PurchaseModule v-else-if="activeTab === INVENTORY_TAB.PURCHASES" />
      <MovementModule v-else-if="activeTab === INVENTORY_TAB.MOVEMENTS" />
    </div>
  </VPageLayout>
</template>
