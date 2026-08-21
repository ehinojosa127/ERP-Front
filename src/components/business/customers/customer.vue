<script lang="ts" src="./customer.ts"></script>

<template>
  <VPageLayout
    title="Clientes"
    description="Administra la cartera de clientes y sus datos de contacto."
  >
    <template #actions>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <VInput
          id="customers-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por nombre, DNI, teléfono o ciudad"
          class="w-full sm:w-80"
        />

        <VButton
          v-permission="createPermission"
          @click="openCreateForm"
        >
          <VIcon name="plus" :size="18" />
          Nuevo cliente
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
      v-if="actionError"
      :message="actionError"
      :duration="5000"
      @dismiss="actionError = ''"
    />

    <VDataState
      :status="listStatus"
      :error-message="errorMessage"
      empty-title="Sin clientes"
      empty-description="No hay clientes que coincidan con la búsqueda actual."
      loading-label="Cargando clientes…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo cliente
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <CustomerTable
          :customers="customers"
          @view="openDetail"
          @edit="openEditForm"
          @delete="askDelete"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>

    <CustomerFormModal
      v-model="isFormOpen"
      :customer="customerToEdit"
      @saved="handleSaved"
    />

    <CustomerDetailModal
      v-model="isDetailOpen"
      :customer="selectedCustomer"
    />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar cliente"
      :message="deleteMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDelete"
    />
  </VPageLayout>
</template>