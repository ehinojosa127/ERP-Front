<script lang="ts" src="./product-detail-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Detalle del producto"
    size="lg"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <dl v-if="product" class="grid gap-3 sm:grid-cols-2">
      <div v-for="row in rows" :key="row.label" class="flex flex-col gap-0.5">
        <dt class="text-xs font-medium uppercase tracking-wide text-muted">
          {{ row.label }}
        </dt>
        <dd class="text-sm text-foreground">{{ row.value }}</dd>
      </div>
    </dl>

    <div v-if="details.length > 0" class="mt-5">
      <h3 class="mb-2 text-sm font-semibold text-foreground">Atributos</h3>
      <ul class="divide-y divide-border-default rounded-lg border border-border-default">
        <li
          v-for="detail in details"
          :key="detail.id"
          class="flex items-center justify-between gap-3 px-3 py-2 text-sm"
        >
          <span class="text-muted">{{ detail.attribute?.name ?? '—' }}</span>
          <span class="font-medium text-foreground">{{ detail.value }}</span>
        </li>
      </ul>
    </div>
  </VModal>
</template>
