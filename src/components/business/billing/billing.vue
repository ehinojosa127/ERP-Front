<script lang="ts" src="./billing.ts"></script>

<template>
  <VPageLayout
    title="Documentos de venta"
    description="Consulta las notas de venta emitidas."
  >
    <div class="mb-4 grid gap-3 md:grid-cols-3">
      <VInput
        v-model="search"
        label="Buscar"
        placeholder="Número, cliente, pedido..."
        @keyup.enter="applyFilters"
      />
      <VSelect
        v-model="documentType"
        label="Tipo de documento"
        :options="documentTypeOptions"
        @update:model-value="applyFilters"
      />
      <VSelect
        v-model="documentStatus"
        label="Estado documento"
        :options="documentStatusOptions"
        @update:model-value="applyFilters"
      />
      <!-- OCULTO_FACTURACION_ELECTRONICA: filtro SUNAT conservado para reactivación. -->
      <VSelect
        v-if="SHOW_ELECTRONIC_BILLING"
        v-model="sunatStatus"
        label="Estado SUNAT"
        :options="sunatStatusOptions"
        @update:model-value="applyFilters"
      />
    </div>

    <div class="mb-4 flex flex-wrap gap-2">
      <VButton size="sm" variant="secondary" @click="applyFilters">
        Aplicar filtros
      </VButton>
      <VButton size="sm" variant="ghost" @click="clearFilters">
        Limpiar
      </VButton>
    </div>

    <VAlert v-if="errorMessage" :message="errorMessage" class="mb-4" />
    <VAlert
      v-if="actionMessage"
      variant="success"
      :message="actionMessage"
      class="mb-4"
      :duration="5000"
      @dismiss="actionMessage = ''"
    />
    <VAlert
      v-if="actionError"
      :message="actionError"
      class="mb-4"
      :duration="8000"
      @dismiss="actionError = ''"
    />

    <VDataState :status="listStatus" empty-message="No hay comprobantes registrados.">
      <BillingTable
        :documents="documents"
        :action-loading="actionLoading"
        :action-document-id="actionDocumentId"
        @view="openDetail"
        @retry="retryDocument"
        @consult="consultDocument"
        @cancel="requestCancel"
        @regenerate="requestRegenerate"
      />
      <VPagination
        v-if="totalPages > 1"
        class="mt-4"
        :current-page="currentPage"
        :total-pages="totalPages"
        :total-items="totalItems"
        @update:current-page="setPage"
      />
    </VDataState>

    <BillingDetailModal
      v-model="isDetailOpen"
      :document-id="selectedId"
      @updated="fetchDocuments"
    />

    <VConfirmDialog
      v-model="isCancelOpen"
      title="Dar de baja comprobante"
      :message="
        cancelTarget
          ? `Se registrará la baja de ${cancelTarget.fullNumber ?? cancelTarget.id}. Indica el motivo.`
          : ''
      "
      confirm-label="Confirmar baja"
      destructive
      :loading="actionLoading === 'cancel'"
      @confirm="confirmCancel"
      @update:model-value="onCancelDialogModelValue"
    >
      <VInput
        v-model="cancelReason"
        class="mt-3"
        label="Motivo de la baja"
        placeholder="Ej. error en datos del cliente"
      />
    </VConfirmDialog>

    <VModal
      v-model="isRegenerateOpen"
      title="Regenerar PDF"
      size="sm"
      @update:model-value="onRegenerateDialogModelValue"
    >
      <p
        v-if="regenerateTarget"
        class="mb-3 text-sm text-muted"
      >
        Comprobante
        <span class="font-medium text-foreground">
          {{ regenerateTarget.fullNumber ?? regenerateTarget.id }}
        </span>
      </p>
      <VSelect
        v-model="selectedRegenerateTemplate"
        label="Plantilla"
        :options="regenerateTemplateOptions"
        :disabled="isRegenerating || regenerateTemplateOptions.length === 0"
      />

      <template #footer>
        <div class="flex justify-end gap-2">
          <VButton
            size="sm"
            variant="secondary"
            @click="closeRegenerateDialog"
          >
            Cancelar
          </VButton>
          <VButton
            size="sm"
            variant="primary"
            :loading="isRegenerating"
            :disabled="!selectedRegenerateTemplate"
            @click="confirmRegenerate"
          >
            Regenerar
          </VButton>
        </div>
      </template>
    </VModal>
  </VPageLayout>
</template>
