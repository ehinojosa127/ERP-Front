<script lang="ts" src="./VLoader.ts"></script>

<template>
  <div
    class="inline-flex flex-col items-center justify-center gap-3"
    role="status"
    aria-live="polite"
  >
    <span
      class="animate-spin rounded-full border-accent border-r-transparent"
      :class="sizeClasses[size]"
    />
    <span v-if="label" class="text-sm text-muted">{{ label }}</span>
  </div>
</template>
