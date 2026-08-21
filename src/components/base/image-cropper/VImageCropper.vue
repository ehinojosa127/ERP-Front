<script lang="ts" src="./VImageCropper.ts"></script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <button
        type="button"
        class="absolute inset-0 bg-black/60"
        aria-label="Cerrar"
        @click="close"
      />
      <div
        class="relative z-10 w-full max-w-md rounded-xl border border-border-default bg-surface p-4 shadow-xl"
      >
        <h3 class="text-base font-semibold text-foreground">
          Recortar foto de perfil
        </h3>
        <p class="mt-1 text-sm text-muted">
          Arrastra para mover y usa la rueda para ampliar o reducir.
        </p>

        <div class="mt-4 flex justify-center">
          <canvas
            ref="canvasRef"
            class="cursor-move rounded-lg border border-border-default"
            :width="CROP_SIZE"
            :height="CROP_SIZE"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
            @wheel.prevent="onWheel"
          />
        </div>

        <p v-if="errorMessage" class="mt-2 text-xs text-[var(--color-danger)]">
          {{ errorMessage }}
        </p>

        <div class="mt-4 flex justify-end gap-2">
          <VButton variant="secondary" @click="close">Cancelar</VButton>
          <VButton @click="confirmCrop">Usar recorte</VButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
