<script lang="ts" src="./VEmptyState.ts"></script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
    <div
      v-if="$slots.icon"
      class="text-muted"
    >
      <slot name="icon" />
    </div>
    <div
      v-else
      class="flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted"
      aria-hidden="true"
    >
      ∅
    </div>
    <div>
      <h3 class="text-base font-medium text-foreground">
        {{ title }}
      </h3>
      <p v-if="description" class="mt-1 text-sm text-muted">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.action" class="mt-2">
      <slot name="action" />
    </div>
  </div>
</template>
