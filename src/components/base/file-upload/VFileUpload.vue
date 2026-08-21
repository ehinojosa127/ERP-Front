<script lang="ts" src="./VFileUpload.ts"></script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-normal text-foreground">
      {{ label }}
    </label>

    <div
      class="flex flex-col gap-3 rounded-lg border border-dashed p-4 transition-colors"
      :class="
        error
          ? 'border-[var(--color-danger)] bg-[var(--color-danger)]/5'
          : hasFile
            ? 'border-accent/40 bg-accent/5'
            : 'border-border-default bg-surface-muted/40 hover:border-accent/30'
      "
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-sm font-medium text-foreground">
            {{ hasFile ? fileName : 'Adjunta un comprobante' }}
          </p>
          <p class="text-xs text-muted">
            {{
              hint ??
                'PDF, JPG o PNG. Arrastra o selecciona un archivo (máx. 5 MB).'
            }}
          </p>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <VButton
            type="button"
            size="sm"
            variant="secondary"
            :disabled="disabled"
            @click="openPicker"
          >
            <VIcon name="plus" :size="16" />
            Seleccionar archivo
          </VButton>
          <VButton
            v-if="hasFile"
            type="button"
            size="sm"
            variant="ghost"
            :disabled="disabled"
            aria-label="Quitar archivo"
            @click="clearFile"
          >
            <VIcon name="trash" :size="16" />
          </VButton>
        </div>
      </div>
    </div>

    <input
      :id="id"
      ref="inputRef"
      type="file"
      class="sr-only"
      :accept="accept"
      :disabled="disabled"
      @change="onChange"
    />

    <p v-if="error" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
  </div>
</template>
