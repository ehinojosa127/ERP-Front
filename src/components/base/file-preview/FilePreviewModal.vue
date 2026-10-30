<script lang="ts" src="./file-preview-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="filename"
    size="xl"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="flex min-h-[min(70vh,40rem)] flex-col">
      <p v-if="isLoading" class="text-sm text-muted">Cargando vista previa…</p>
      <p v-else-if="error" class="text-sm text-[var(--color-danger)]">
        {{ error }}
      </p>
      <p
        v-else-if="infoMessage"
        class="rounded-lg border border-border-default bg-surface-muted p-4 text-sm text-muted"
      >
        {{ infoMessage }}
      </p>

      <iframe
        v-else-if="previewKind === 'pdf' && objectUrl"
        :src="objectUrl"
        title="Vista previa PDF"
        class="min-h-[min(70vh,40rem)] w-full rounded-lg border border-border-default bg-surface-muted"
      />

      <div
        v-else-if="previewKind === 'image' && objectUrl"
        class="flex min-h-[min(70vh,40rem)] items-center justify-center overflow-auto rounded-lg border border-border-default bg-surface-muted p-4"
      >
        <img
          :src="objectUrl"
          :alt="filename"
          class="max-h-[min(68vh,38rem)] max-w-full object-contain"
        >
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton variant="secondary" size="sm" @click="close">
          Cerrar
        </VButton>
        <VButton
          v-if="url || file"
          size="sm"
          :disabled="isLoading"
          @click="download"
        >
          Descargar
        </VButton>
      </div>
    </template>
  </VModal>
</template>
