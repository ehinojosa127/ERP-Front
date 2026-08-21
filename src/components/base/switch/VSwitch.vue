<script lang="ts" src="./VSwitch.ts"></script>

<template>
  <label class="inline-flex cursor-pointer items-center gap-3">
    <button
      :id="id"
      type="button"
      role="switch"
      :name="name"
      :aria-checked="modelValue"
      :disabled="disabled"
      class="relative inline-flex h-6 w-11 shrink-0 rounded-full border border-border-default transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
      :class="modelValue ? 'bg-accent' : 'bg-surface-muted'"
      @click="$emit('update:modelValue', !modelValue)"
    >
      <span
        class="pointer-events-none inline-block size-5 translate-y-0.5 rounded-full bg-white shadow transition-transform"
        :class="modelValue ? 'translate-x-5' : 'translate-x-0.5'"
      />
    </button>
    <span v-if="label" class="text-sm text-foreground">{{ label }}</span>
  </label>
</template>
