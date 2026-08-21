<script lang="ts" src="./VImagePlaceholder.ts"></script>

<template>
  <div
    class="relative flex h-full min-h-[280px] w-full overflow-hidden rounded-2xl border border-border-default bg-surface-muted shadow-sm transition-colors duration-200"
  >
    <img
      v-if="imageSrc"
      :src="imageSrc"
      :alt="imageAlt"
      class="size-full object-cover"
    >
    <div
      v-else
      class="flex size-full flex-col items-center justify-center gap-4 p-8"
    >
      <slot name="icon">
        <div
          class="flex size-20 items-center justify-center rounded-2xl border border-border-default bg-surface shadow-sm transition-colors duration-200"
          aria-hidden="true"
        >
          <svg
            class="size-10 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z"
            />
          </svg>
        </div>
      </slot>
      <p class="text-sm font-medium text-muted">
        {{ helperText }}
      </p>
    </div>
  </div>
</template>
