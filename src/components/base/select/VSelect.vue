<script lang="ts" src="./VSelect.ts"></script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-normal text-foreground">
      {{ label }}
      <span v-if="required" class="text-[var(--color-danger)]">*</span>
    </label>
    <div class="relative">
      <select
        :id="id"
        :name="name"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :aria-invalid="hasError"
        class="h-10 w-full appearance-none rounded-lg border bg-surface py-2 pl-3 pr-10 text-sm font-normal text-foreground outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="
          hasError
            ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20'
            : 'border-border-default focus:border-accent focus:ring-accent/20'
        "
        @change="onChange"
      >
        <option v-if="placeholder" value="">{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <span
        class="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted"
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
    <p v-if="hasError" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
  </div>
</template>
