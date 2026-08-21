<script lang="ts" src="./supplier.ts"></script>

<template>
  <VPageLayout
    title="Proveedores"
    description="Administra proveedores naturales y empresas, y sus datos de contacto."
  >
    <template #actions>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <VInput
          id="suppliers-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por nombre, RUC, DNI, teléfono o ciudad"
          class="w-full sm:w-80"
        />
        <VButton
          v-if="isKindFilterActive"
          variant="secondary"
          size="sm"
          @click="clearKindFilter"
        >
          Limpiar filtros
        </VButton>
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo proveedor
        </VButton>
      </div>
    </template>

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
      empty-title="Sin proveedores"
      empty-description="No hay proveedores que coincidan con los filtros actuales."
      loading-label="Cargando proveedores…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo proveedor
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <SupplierTable
          :suppliers="suppliers"
          :kind="kind"
          :kind-options="kindFilterOptions"
          :kind-active="isKindFilterActive"
          @update:kind="kind = $event"
          @clear-kind="clearKindFilter"
          @view="openDetail"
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

    <SupplierFormModal
      v-model="isFormOpen"
      :supplier="supplierToEdit"
      @saved="handleSaved"
    />

    <SupplierDetailModal v-model="isDetailOpen" :supplier="selectedSupplier" />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar proveedor"
      :message="deleteMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDelete"
    />
  </VPageLayout>
</template>
