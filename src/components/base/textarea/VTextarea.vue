<script lang="ts" src="./VTextarea.ts"></script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-medium text-foreground">
      {{ label }}
      <span v-if="required" class="text-[var(--color-danger)]">*</span>
    </label>
    <textarea
      :id="id"
      :name="name"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :aria-invalid="hasError"
      class="w-full rounded-lg border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
      :class="
        hasError
          ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20'
          : 'border-border-default focus:border-accent focus:ring-accent/20'
      "
      @input="onInput"
    />
    <p v-if="hasError" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
  </div>
</template>
