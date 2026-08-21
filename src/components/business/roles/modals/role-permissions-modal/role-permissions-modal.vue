<script lang="ts" src="./role-permissions-modal.ts"></script>

<template>
  <VModal :model-value="modelValue" :title="title" @update:model-value="close">
    <div class="flex flex-col gap-4">
      <VAlert v-if="formError" :message="formError" />

      <p class="text-sm text-muted">{{ selectionSummary }}</p>

      <VDataState
        :status="permissionsStatus"
        empty-title="Sin permisos disponibles"
        empty-description="El catálogo de permisos está vacío."
        loading-label="Cargando permisos…"
        @retry="retry"
      >
        <div class="flex max-h-96 flex-col gap-3 overflow-y-auto pr-1">
          <section
            v-for="group in groups"
            :key="group.key"
            class="rounded-lg border border-border-default bg-surface-muted/40"
          >
            <header
              class="flex flex-wrap items-center justify-between gap-2 border-b border-border-default px-3 py-2"
            >
              <h3 class="text-sm font-semibold text-foreground">
                {{ group.label }}
                <span class="ml-1 text-xs font-normal text-muted">
                  ({{ groupSelectedCount(group) }}/{{ group.permissions.length }})
                </span>
              </h3>
              <div class="flex items-center gap-1">
                <VButton
                  variant="ghost"
                  size="sm"
                  :disabled="isSubmitting"
                  @click="selectGroup(group)"
                >
                  Todos
                </VButton>
                <VButton
                  variant="ghost"
                  size="sm"
                  :disabled="isSubmitting"
                  @click="clearGroup(group)"
                >
                  Ninguno
                </VButton>
              </div>
            </header>

            <div class="grid gap-2 px-3 py-2.5 sm:grid-cols-2">
              <VCheckbox
                v-for="permission in group.permissions"
                :id="`permission-${permission.id}`"
                :key="permission.id"
                :model-value="isSelected(permission.id)"
                :label="permission.label"
                :disabled="isSubmitting"
                @update:model-value="onPermissionChecked(permission.id, $event)"
              />
            </div>
          </section>
        </div>
      </VDataState>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton variant="secondary" :disabled="isSubmitting" @click="close">
          Cancelar
        </VButton>
        <VButton :loading="isSubmitting" @click="handleSubmit">
          Guardar permisos
        </VButton>
      </div>
    </template>
  </VModal>
</template>
