<script lang="ts" src="./VAlert.ts"></script>

<template>
  <div
    role="alert"
    class="flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm"
    :class="alertClasses"
  >
    <VIcon name="alert" :size="18" />
    <span class="leading-snug">{{ message }}</span>
  </div>
</template>
