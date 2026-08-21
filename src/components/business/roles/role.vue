<script lang="ts" src="./role.ts"></script>

<template>
  <VPageLayout
    title="Roles y permisos"
    description="Define los roles de la organización y los permisos que concede cada uno."
  >
    <template #actions>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <VInput
          id="roles-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por rol o descripción"
          class="w-full sm:w-80"
        />
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo rol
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
      empty-title="Sin roles"
      empty-description="No hay roles que coincidan con la búsqueda actual."
      loading-label="Cargando roles…"
      @retry="retry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo rol
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <RoleTable
          :roles="roles"
          @edit="openEditForm"
          @manage-permissions="openPermissions"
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

    <RoleFormModal
      v-model="isFormOpen"
      :role="selectedRole"
      @saved="handleRoleSaved"
    />

    <RolePermissionsModal
      v-model="isPermissionsOpen"
      :role="selectedRole"
      @saved="handlePermissionsSaved"
    />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar rol"
      :message="confirmMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDeletion"
    />
  </VPageLayout>
</template>
