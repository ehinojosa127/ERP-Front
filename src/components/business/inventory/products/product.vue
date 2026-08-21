<script lang="ts" src="./product.ts"></script>

<template>
  <section class="flex flex-col gap-4">
    <div
      class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <h2 class="text-center text-lg font-semibold text-foreground sm:text-left">
        Productos
      </h2>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end"
      >
        <VInput
          id="products-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por nombre, descripción o SKU"
          class="w-full sm:w-80"
        />
        <VButton
          v-if="hasAdvancedFilters"
          variant="secondary"
          size="sm"
          @click="clearAllAdvancedFilters"
        >
          Limpiar filtros
        </VButton>
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo producto
        </VButton>
      </div>
    </div>

    <VAlert
      v-if="successMessage"
      variant="success"
      :message="successMessage"
      :duration="5000"
      @dismiss="successMessage = ''"
    />
    <VAlert
      v-if="deleteError"
      :message="deleteError"
      :duration="5000"
      @dismiss="deleteError = ''"
    />

    <VDataState
      :status="listStatus"
      :error-message="errorMessage"
      empty-title="Sin productos"
      empty-description="No hay productos que coincidan con los filtros actuales."
      loading-label="Cargando productos…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo producto
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <ProductTable
          :products="products"
          :category="category"
          :category-options="categoryOptions"
          :category-active="isCategoryFilterActive"
          :min-price="minPriceDraft"
          :max-price="maxPriceDraft"
          :price-active="isPriceFilterActive"
          @update:category="category = $event"
          @update:min-price="minPriceDraft = $event"
          @update:max-price="maxPriceDraft = $event"
          @apply-price="applyPriceFilter"
          @clear-category="clearCategoryFilter"
          @clear-price="clearPriceFilter"
          @view="openDetail"
          @kardex="openKardex"
          @edit="openEditForm"
          @delete="openDeleteConfirm"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>

    <ProductFormModal
      v-model="isFormOpen"
      :product="productToEdit"
      @saved="handleSaved"
    />

    <ProductDetailModal v-model="isDetailOpen" :product="selectedProduct" />

    <ProductKardexModal v-model="isKardexOpen" :product="productForKardex" />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar producto"
      :message="deleteMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDelete"
    />
  </section>
</template>
