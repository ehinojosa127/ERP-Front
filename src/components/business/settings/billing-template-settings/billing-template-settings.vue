<script lang="ts" src="./billing-template-settings.ts"></script>

<template>
  <VCard
    title="Plantilla de comprobantes electrónicos"
    subtitle="Elige el diseño del PDF para los próximos comprobantes emitidos."
  >
    <VAlert v-if="error" :message="error" class="mb-4" />
    <VAlert
      v-if="success"
      :message="success"
      variant="success"
      class="mb-4"
    />

    <p v-if="isLoading" class="text-sm text-muted">Cargando plantillas…</p>

    <div v-else class="flex flex-col gap-4">
      <VSelect
        id="billing-pdf-template"
        v-model="selectedCode"
        label="Plantilla PDF"
        :options="templateOptions"
        :disabled="isSaving || templateOptions.length === 0"
      />

      <p class="text-sm text-muted">
        «Con logo de la empresa» muestra la identidad visual de tu negocio. «Formato estándar» utiliza un diseño simple sin logo.
      </p>

      <div class="flex justify-end">
        <VButton
          size="sm"
          :loading="isSaving"
          :disabled="isSaving || !selectedCode"
          @click="saveTemplate"
        >
          Guardar plantilla
        </VButton>
      </div>
    </div>
  </VCard>
</template>
