<script lang="ts" src="./billing-detail-modal.ts"></script>

<template>
  <!-- OCULTO_FACTURACION_ELECTRONICA: se conservan bloques SUNAT y descargas XML/CDR. -->
  <VModal
    :model-value="modelValue"
    title="Detalle del comprobante"
    size="lg"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VAlert v-if="actionError" :message="actionError" class="mb-4" />

    <VDataState :status="viewStatus" :error-message="actionError">
      <div v-if="document" class="flex flex-col gap-5">
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Tipo
            </p>
            <p class="text-sm">{{ documentTypeLabel }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Número
            </p>
            <p class="text-sm font-semibold tabular-nums">
              {{ document.fullNumber ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Fecha
            </p>
            <p class="text-sm">
              {{ document.issueDate ? formatDate(document.issueDate) : '—' }}
            </p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Pedido
            </p>
            <p class="text-sm tabular-nums">
              {{ document.orderNumber ?? document.externalReference ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Receptor
            </p>
            <p class="text-sm">{{ document.recipientName ?? '—' }}</p>
            <p v-if="document.recipientDocument" class="text-xs text-muted">
              {{ document.recipientDocument }}
            </p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Total
            </p>
            <p class="text-sm font-semibold tabular-nums">
              {{ document.total != null ? formatCurrency(document.total) : '—' }}
            </p>
          </div>
        </div>

        <section class="grid gap-2 rounded-lg border border-border-default p-3 sm:grid-cols-2">
          <div>
            <p class="text-xs text-muted">Estado documento</p>
            <VBadge :variant="billingDocumentStatusBadge(document.documentStatus)">
              {{
                BILLING_DOCUMENT_STATUS_LABELS[document.documentStatus ?? ''] ??
                document.documentStatus ??
                '—'
              }}
            </VBadge>
          </div>
          <div v-if="SHOW_ELECTRONIC_BILLING && !document.internal">
            <p class="text-xs text-muted">Estado SUNAT</p>
            <VBadge :variant="billingSunatStatusBadge(document.sunatStatus)">
              {{
                BILLING_SUNAT_STATUS_LABELS[document.sunatStatus ?? ''] ??
                document.sunatStatus ??
                '—'
              }}
            </VBadge>
          </div>
        </section>

        <section
          v-if="
            SHOW_ELECTRONIC_BILLING && document.sunatStatus &&
            document.sunatStatus !== 'accepted' &&
            (document.sunatCode || document.sunatDescription)
          "
          class="rounded-lg border p-3"
          :class="
            document.sunatStatus === 'rejected' ||
            document.sunatStatus === 'communicationError'
              ? 'border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5'
              : 'border-[var(--color-warning)]/30 bg-[var(--color-warning)]/5'
          "
        >
          <p
            class="text-sm font-semibold"
            :class="
              document.sunatStatus === 'rejected' ||
              document.sunatStatus === 'communicationError'
                ? 'text-[var(--color-danger)]'
                : 'text-[var(--color-warning)]'
            "
          >
            {{
              BILLING_SUNAT_STATUS_LABELS[document.sunatStatus] ??
              document.sunatStatus
            }}
          </p>
          <p v-if="document.sunatCode" class="text-sm text-muted">
            Código: {{ document.sunatCode }}
          </p>
          <p v-if="document.sunatDescription" class="text-sm">
            {{ document.sunatDescription }}
          </p>
        </section>

        <section v-if="document.items?.length" class="flex flex-col gap-2">
          <h3 class="text-sm font-semibold text-foreground">Ítems</h3>
          <VTable striped>
            <template #head>
              <tr class="text-xs font-medium uppercase tracking-wide text-muted">
                <th class="px-4 py-2.5 text-left">Descripción</th>
                <th class="px-4 py-2.5 text-left">Cant.</th>
                <th class="px-4 py-2.5 text-left">P. unit.</th>
                <th class="px-4 py-2.5 text-left">Total</th>
              </tr>
            </template>
            <tr v-for="item in document.items" :key="item.lineNumber">
              <td class="px-4 py-2.5 text-foreground">{{ item.description }}</td>
              <td class="px-4 py-2.5 tabular-nums">{{ item.quantity }}</td>
              <td class="px-4 py-2.5 tabular-nums">
                {{ formatCurrency(item.unitValue) }}
              </td>
              <td class="px-4 py-2.5 tabular-nums">
                {{ formatCurrency(item.total) }}
              </td>
            </tr>
          </VTable>
        </section>

        <div class="flex flex-wrap gap-2">
          <VButton
            v-permission="pdfPermission"
            size="sm"
            variant="secondary"
            @click="previewPdf"
          >
            Ver PDF
          </VButton>
          <VButton
            v-permission="pdfPermission"
            size="sm"
            variant="secondary"
            @click="download('pdf')"
          >
            Descargar PDF
          </VButton>
          <VButton
            v-if="SHOW_ELECTRONIC_BILLING && !document.internal"
            v-permission="xmlPermission"
            size="sm"
            variant="secondary"
            @click="download('xml')"
          >
            Descargar XML
          </VButton>
          <VButton
            v-if="SHOW_ELECTRONIC_BILLING && !document.internal"
            v-permission="cdrPermission"
            size="sm"
            variant="secondary"
            @click="download('cdr')"
          >
            Descargar CDR
          </VButton>
        </div>
      </div>
    </VDataState>

    <template #footer>
      <div class="flex justify-end">
        <VButton variant="secondary" @click="close">Cerrar</VButton>
      </div>
    </template>
  </VModal>

  <FilePreviewModal
    v-model="isPreviewOpen"
    :url="previewUrl"
    :filename="previewFilename"
  />
</template>
