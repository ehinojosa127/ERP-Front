<script lang="ts" src="./VInput.ts"></script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-normal text-foreground">
      {{ label }}
      <span v-if="required" class="text-[var(--color-danger)]">*</span>
    </label>

    <div class="relative">
      <input
        :id="id"
        :name="name"
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :autocomplete="autocomplete"
        :min="min"
        :max="max"
        :step="step"
        :aria-invalid="hasError"
        class="h-10 w-full rounded-lg border bg-surface px-3 text-sm font-normal text-foreground outline-none transition-colors placeholder:font-normal placeholder:text-muted focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          isPassword ? 'pr-10' : '',
          hasError
            ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20'
            : 'border-border-default focus:border-accent focus:ring-accent/20',
        ]"
        @input="onInput"
      >

      <button
        v-if="isPassword"
        type="button"
        class="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center text-muted transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
        :disabled="disabled"
        :aria-label="isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :title="isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        @click="togglePasswordVisibility"
      >
        <VIcon :name="isPasswordVisible ? 'view-off' : 'view'" :size="18" />
      </button>
    </div>

    <p v-if="hasError" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
  </div>
</template>
