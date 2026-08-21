<script lang="ts" src="./VPagination.ts"></script>

<template>
  <nav
    v-if="totalPages > 1"
    class="flex flex-wrap items-center justify-between gap-3"
    aria-label="Paginación"
  >
    <p class="text-sm text-muted">
      Página {{ currentPage }} de {{ totalPages }}
      <span v-if="totalItems !== undefined"> · {{ totalItems }} registros</span>
    </p>
    <div class="flex items-center gap-2">
      <VButton
        variant="secondary"
        size="sm"
        :disabled="disabled || !canGoPrevious"
        @click="goToPage(currentPage - 1)"
      >
        Anterior
      </VButton>
      <VButton
        variant="secondary"
        size="sm"
        :disabled="disabled || !canGoNext"
        @click="goToPage(currentPage + 1)"
      >
        Siguiente
      </VButton>
    </div>
  </nav>
</template>
