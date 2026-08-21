<script lang="ts" src="./login-theme-toggle.ts"></script>

<template>
  <button
    type="button"
    class="rounded-lg border border-border-default p-2 text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
    :aria-label="isDark ? 'Activar modo claro' : 'Activar modo oscuro'"
    @click="toggleTheme"
  >
    <VIcon :name="isDark ? 'sun' : 'moon'" />
  </button>
</template>
