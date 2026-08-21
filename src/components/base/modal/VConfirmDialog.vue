<script lang="ts" src="./VConfirmDialog.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    layer="confirm"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <p class="text-sm text-muted">{{ message }}</p>
    <slot />

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton variant="secondary" :disabled="loading" @click="cancel">
          {{ cancelLabel }}
        </VButton>
        <VButton
          :variant="destructive ? 'danger' : 'primary'"
          :loading="loading"
          @click="emit('confirm')"
        >
          {{ confirmLabel }}
        </VButton>
      </div>
    </template>
  </VModal>
</template>
