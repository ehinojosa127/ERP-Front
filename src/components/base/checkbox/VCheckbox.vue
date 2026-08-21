<script lang="ts" src="./VCheckbox.ts"></script>

<template>
  <label class="inline-flex cursor-pointer items-center gap-2">
    <input
      :id="id"
      :name="name"
      type="checkbox"
      class="size-4 rounded border-border-default text-accent focus:ring-accent/20"
      :checked="modelValue"
      :disabled="disabled"
      @change="onChange"
    >
    <span v-if="label" class="text-sm text-foreground">{{ label }}</span>
  </label>
</template>
