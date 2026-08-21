<script lang="ts" src="./VColumnFilter.ts"></script>

<template>
  <div :ref="setRootEl" class="relative inline-flex items-center gap-1">
    <span>{{ title }}</span>
    <button
      type="button"
      class="inline-flex size-7 items-center justify-center rounded transition-colors"
      :class="buttonClass"
      :aria-label="label"
      :aria-expanded="isOpen"
      :title="label"
      @click.stop="isOpen ? close() : openPanel()"
    >
      <VIcon name="filter" :size="14" />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        :ref="setPanelEl"
        class="column-filter-panel rounded-lg border border-border-default bg-surface p-3 shadow-lg"
        :style="panelStyle"
        @click.stop
      >
        <div class="flex flex-col gap-3">
          <slot />

          <div class="flex items-center justify-between gap-2">
            <VButton
              v-if="active"
              type="button"
              variant="ghost"
              size="sm"
              @click="handleClear"
            >
              Limpiar
            </VButton>
            <VButton
              type="button"
              variant="secondary"
              size="sm"
              class="ml-auto"
              @click="close"
            >
              Cerrar
            </VButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.column-filter-panel :deep(label) {
  font-weight: 400;
}

.column-filter-panel :deep(input),
.column-filter-panel :deep(select) {
  font-weight: 400;
}

.column-filter-panel :deep(input::placeholder) {
  font-weight: 400;
}
</style>
