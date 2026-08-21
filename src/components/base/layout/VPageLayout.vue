<script lang="ts" src="./VPageLayout.ts"></script>

<template>
  <section class="mx-auto flex w-full max-w-7xl flex-col gap-6">
    <header
      class="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="min-w-0 text-center sm:text-left">
        <h2 class="text-xl font-semibold text-foreground">{{ title }}</h2>
        <p v-if="description" class="mt-1 text-sm text-muted">
          {{ description }}
        </p>
      </div>
      <div
        v-if="$slots.actions"
        class="flex flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <slot name="actions" />
      </div>
    </header>

    <slot />
  </section>
</template>
