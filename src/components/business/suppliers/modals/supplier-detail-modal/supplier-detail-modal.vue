<script lang="ts" src="./supplier-detail-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col gap-5">
      <div v-if="kindLabel" class="flex items-center gap-2">
        <span class="text-xs font-medium uppercase tracking-wide text-muted">
          Tipo
        </span>
        <VBadge variant="info">{{ kindLabel }}</VBadge>
      </div>

      <dl class="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <div v-for="field in generalFields" :key="field.label" class="min-w-0">
          <dt class="text-xs font-medium uppercase tracking-wide text-muted">
            {{ field.label }}
          </dt>
          <dd class="mt-0.5 truncate text-sm text-foreground">
            {{ field.value }}
          </dd>
        </div>
      </dl>

      <div
        v-permission="auditPermission"
        class="rounded-lg border border-border-default bg-surface-muted p-4"
      >
        <p class="text-xs font-semibold uppercase tracking-wide text-muted">
          Auditoría
        </p>
        <dl class="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div v-for="field in auditFields" :key="field.label" class="min-w-0">
            <dt class="text-xs font-medium text-muted">{{ field.label }}</dt>
            <dd class="mt-0.5 truncate text-sm text-foreground">
              {{ field.value }}
            </dd>
          </div>
        </dl>
      </div>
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
