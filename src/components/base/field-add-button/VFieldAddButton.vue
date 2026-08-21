<script lang="ts" src="./VFieldAddButton.ts"></script>

<template>
  <VTooltip :text="label">
    <button
      v-if="permission"
      v-permission="permission"
      type="button"
      :class="buttonClass"
      :disabled="disabled"
      :aria-label="label"
      @click="emit('click')"
    >
      <VIcon name="plus" :size="12" />
    </button>
    <button
      v-else
      type="button"
      :class="buttonClass"
      :disabled="disabled"
      :aria-label="label"
      @click="emit('click')"
    >
      <VIcon name="plus" :size="12" />
    </button>
  </VTooltip>
</template>
