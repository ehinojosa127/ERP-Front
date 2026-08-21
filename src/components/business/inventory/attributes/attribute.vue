<script lang="ts" src="./attribute.ts"></script>

<template>
  <section class="flex flex-col gap-4">
    <div
      class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <h2 class="text-center text-lg font-semibold text-foreground sm:text-left">
        Atributos
      </h2>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end"
      >
        <VInput
          id="attributes-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar atributo"
          class="w-full sm:w-72"
        />
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo atributo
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
      empty-title="Sin atributos"
      empty-description="No hay atributos que coincidan con la búsqueda."
      loading-label="Cargando atributos…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo atributo
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <AttributeTable
          :attributes="attributes"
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

    <AttributeFormModal
      v-model="isFormOpen"
      :attribute="attributeToEdit"
      @saved="handleSaved"
    />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Eliminar atributo"
      :message="deleteMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeleting"
      @confirm="confirmDelete"
    />
  </section>
</template>
