<script lang="ts" src="./user.ts"></script>

<template>
  <VPageLayout
    title="Usuarios"
    description="Administra las cuentas de acceso y el rol asignado a cada usuario."
  >
    <template #actions>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <VInput
          id="users-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por usuario, correo o rol"
          class="w-full sm:w-80"
        />
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo usuario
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
      empty-title="Sin usuarios"
      empty-description="No hay usuarios que coincidan con la búsqueda actual."
      loading-label="Cargando usuarios…"
      @retry="retry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo usuario
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <UserTable
          :users="users"
          @edit="openEditForm"
          @delete="requestDeletion"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>

    <UserFormModal
      v-model="isFormOpen"
      :user="selectedUser"
      @saved="handleSaved"
    />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar usuario"
      :message="confirmMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDeletion"
    />
  </VPageLayout>
</template>
