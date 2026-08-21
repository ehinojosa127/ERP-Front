<script lang="ts" src="./VDataState.ts"></script>

<template>
  <div
    v-if="status === requestStatus.LOADING"
    class="flex items-center justify-center py-16"
  >
    <VLoader :label="loadingLabel" />
  </div>

  <div
    v-else-if="status === requestStatus.ERROR"
    class="flex flex-col items-center gap-4 py-16 text-center"
  >
    <VEmptyState
      title="No se pudo cargar la información"
      :description="errorMessage"
    >
      <template #action>
        <VButton variant="secondary" size="sm" @click="$emit('retry')">
          Reintentar
        </VButton>
      </template>
    </VEmptyState>
  </div>

  <VEmptyState
    v-else-if="status === requestStatus.EMPTY"
    :title="emptyTitle"
    :description="emptyDescription"
  >
    <template v-if="$slots['empty-action']" #action>
      <slot name="empty-action" />
    </template>
  </VEmptyState>

  <slot v-else />
</template>
