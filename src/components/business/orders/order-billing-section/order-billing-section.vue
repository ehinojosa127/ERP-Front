<script lang="ts" src="./order-billing-section.ts"></script>

<template>
  <!-- OCULTO_FACTURACION_ELECTRONICA: se conservan bloques SUNAT y descargas XML/CDR. -->
  <section class="flex flex-col gap-3 rounded-lg border border-border-default p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-sm font-semibold text-foreground">Documentos de venta</h3>
      <VButton
        v-if="!hasDocument && !isReadonly"
        v-permission="issuePermission"
        size="sm"
        variant="secondary"
        :disabled="isLoading"
        @click="openIssue"
      >
        Emitir comprobante
      </VButton>
    </div>

    <p v-if="isLoading" class="text-sm text-muted">Cargando documentos de venta…</p>

    <VAlert v-if="actionError" :message="actionError" />
    <VAlert
      v-if="SHOW_ELECTRONIC_BILLING && info?.billingError"
      :message="info.billingError"
    />
    <VAlert
      v-if="SHOW_ELECTRONIC_BILLING && info?.warning"
      :message="info.warning"
    />

    <div
      v-if="SHOW_ELECTRONIC_BILLING && info?.sunatRejected"
      class="rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 p-3 text-sm"
    >
      <p class="font-semibold text-[var(--color-danger)]">
        Rechazado por SUNAT
      </p>
      <p v-if="info.sunatCode">Código: {{ info.sunatCode }}</p>
      <p>{{ info.sunatMessage }}</p>
    </div>

    <div v-if="activeDocument" class="grid gap-3 sm:grid-cols-2">
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">Tipo</p>
        <p class="text-sm">{{ documentTypeLabel }}</p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">Documento</p>
        <p class="text-sm font-semibold tabular-nums">
          {{ activeDocument.fullNumber ?? '—' }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">Estado documento</p>
        <VBadge :variant="billingDocumentStatusBadge(activeDocument.documentStatus)">
          {{
            BILLING_DOCUMENT_STATUS_LABELS[activeDocument.documentStatus ?? ''] ??
            activeDocument.documentStatus ??
            '—'
          }}
        </VBadge>
      </div>
      <div v-if="SHOW_ELECTRONIC_BILLING && !activeDocument.internal">
        <p class="text-xs uppercase tracking-wide text-muted">Estado SUNAT</p>
        <VBadge :variant="billingSunatStatusBadge(activeDocument.sunatStatus)">
          {{
            BILLING_SUNAT_STATUS_LABELS[activeDocument.sunatStatus ?? ''] ??
            activeDocument.sunatStatus ??
            '—'
          }}
        </VBadge>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">Total</p>
        <p class="text-sm tabular-nums">
          {{
            activeDocument.total != null
              ? formatCurrency(activeDocument.total)
              : '—'
          }}
        </p>
      </div>
      <div>
        <p class="text-xs uppercase tracking-wide text-muted">Fecha</p>
        <p class="text-sm">
          {{
            activeDocument.issueDate
              ? formatDate(activeDocument.issueDate)
              : '—'
          }}
        </p>
      </div>
    </div>

    <p v-else-if="!isLoading" class="text-sm text-muted">
      Este pedido aún no tiene comprobante asociado.
    </p>

    <div
      v-if="activeDocument"
      class="flex flex-wrap gap-2"
    >
      <VButton
        v-permission="pdfPermission"
        size="sm"
        variant="ghost"
        @click="previewPdf"
      >
        Ver PDF
      </VButton>
      <VButton
        v-if="SHOW_ELECTRONIC_BILLING && !activeDocument.internal"
        v-permission="xmlPermission"
        size="sm"
        variant="ghost"
        @click="download('xml')"
      >
        Descargar XML
      </VButton>
      <VButton
        v-if="SHOW_ELECTRONIC_BILLING && !activeDocument.internal"
        v-permission="cdrPermission"
        size="sm"
        variant="ghost"
        @click="download('cdr')"
      >
        Descargar CDR
      </VButton>
    </div>

    <VModal
      v-if="!isReadonly"
      v-model="isIssueOpen"
      title="Emitir comprobante"
      size="md"
    >
      <VAlert
        v-if="SHOW_ELECTRONIC_BILLING && !billingAvailable"
        message="El servicio de facturación no está disponible temporalmente."
        class="mb-3"
      />
      <VSelect
        v-model="selectedKind"
        label="Tipo de documento"
        :options="kindOptions"
      />
      <template #footer>
        <div class="flex justify-end gap-2">
          <VButton variant="secondary" @click="isIssueOpen = false">
            Cancelar
          </VButton>
          <VButton
            v-permission="issuePermission"
            :loading="isIssuing"
            :disabled="!selectedKind || !kindOptions.some(option => option.value === selectedKind && !option.disabled) || (SHOW_ELECTRONIC_BILLING && !billingAvailable)"
            @click="issueDocument"
          >
            Emitir
          </VButton>
        </div>
      </template>
    </VModal>

    <FilePreviewModal
      v-model="isPreviewOpen"
      :url="previewUrl"
      :filename="previewFilename"
    />
  </section>
</template>
