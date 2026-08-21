<script lang="ts" src="./VModal.ts"></script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 flex items-center justify-center p-3 sm:p-4"
        :class="layerClass"
      >
        <button
          type="button"
          class="absolute inset-0 bg-black/50"
          aria-label="Cerrar modal"
          @click="closeModal"
        />
        <div
          role="dialog"
          aria-modal="true"
          class="relative z-10 flex w-full flex-col overflow-hidden rounded-xl border border-border-default bg-surface shadow-xl"
          :class="[sizeClass, 'max-h-[min(90vh,52rem)]']"
        >
          <div
            v-if="title || closable"
            class="flex shrink-0 items-center justify-between border-b border-border-default px-5 py-4"
          >
            <h2 v-if="title" class="text-lg font-semibold text-foreground">
              {{ title }}
            </h2>
            <button
              v-if="closable"
              type="button"
              class="ml-auto inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2.5 py-1.5 text-base leading-none text-muted hover:bg-surface-muted hover:text-foreground"
              aria-label="Cerrar"
              @click="closeModal"
            >
              ✕
            </button>
          </div>
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <slot />
          </div>
          <div
            v-if="$slots.footer"
            class="shrink-0 border-t border-border-default px-5 py-4"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
