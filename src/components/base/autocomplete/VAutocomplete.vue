<script lang="ts" src="./VAutocomplete.ts"></script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-normal text-foreground">
      {{ label }}
      <span v-if="required" class="text-[var(--color-danger)]">*</span>
    </label>

    <input
      :id="id"
      :name="name"
      type="text"
      :list="datalistId"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-invalid="hasError"
      autocomplete="off"
      class="h-10 w-full rounded-lg border bg-surface px-3 text-sm font-normal text-foreground outline-none transition-colors placeholder:font-normal placeholder:text-muted focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
      :class="
        hasError
          ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20'
          : 'border-border-default focus:border-accent focus:ring-accent/20'
      "
      @input="onInput"
    >

    <datalist :id="datalistId">
      <option
        v-for="option in normalizedOptions"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label !== option.value ? option.label : undefined }}
      </option>
    </datalist>

    <p v-if="hasError" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
  </div>
</template>
