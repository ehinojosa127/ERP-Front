<script lang="ts" src="./customer-detail-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col gap-5">
      <section class="grid gap-3 sm:grid-cols-2">
        <div v-for="field in generalFields" :key="field.label">
          <VText variant="caption">{{ field.label }}</VText>
          <VText variant="subtitle">{{ field.value }}</VText>
        </div>
      </section>

      <section
        v-permission="auditPermission"
        class="rounded-lg border border-border-default bg-surface-muted p-4"
      >
        <VText variant="caption" as="h3">Auditoría</VText>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <div v-for="field in auditFields" :key="field.label">
            <VText variant="caption">{{ field.label }}</VText>
            <VText variant="body">{{ field.value }}</VText>
          </div>
        </div>
      </section>
    </div>

    <template #footer>
      <div class="flex justify-end">
        <VButton variant="secondary" @click="emit('update:modelValue', false)">
          Cerrar
        </VButton>
      </div>
    </template>
  </VModal>
</template>
