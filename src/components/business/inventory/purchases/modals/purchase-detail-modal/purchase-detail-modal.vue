<script lang="ts" src="./purchase-detail-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Detalle de compra"
    size="lg"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div v-if="purchase" class="flex flex-col gap-5">
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Número
          </p>
          <p class="text-sm font-semibold tabular-nums">
            {{ purchase.purchaseNumber }}
          </p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Proveedor
          </p>
          <p class="text-sm">{{ supplierLabel }}</p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Fecha
          </p>
          <p class="text-sm">{{ formatDate(purchase.purchaseDate) }}</p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Estado
          </p>
          <VBadge :variant="PURCHASE_STATUS_BADGE[purchase.status]">
            {{ PURCHASE_STATUS_LABELS[purchase.status] }}
          </VBadge>
        </div>
      </div>

      <section v-if="purchase.document?.hasFile" class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">
          Comprobante del proveedor
        </h3>
        <div class="rounded-lg border border-border-default p-3 text-sm">
          <p class="font-medium text-foreground">
            {{ purchase.document.fileName }}
          </p>
          <p v-if="purchase.document.documentType" class="text-muted">
            {{ purchase.document.documentType }}
            <span v-if="purchase.document.series || purchase.document.number">
              · {{ purchase.document.series }}-{{ purchase.document.number }}
            </span>
          </p>
          <div class="mt-2 flex flex-wrap gap-2">
            <VButton
              v-if="canPreviewDocument"
              size="sm"
              variant="ghost"
              @click="openDocumentPreview"
            >
              Ver
            </VButton>
            <VButton size="sm" variant="ghost" @click="downloadDocument">
              Descargar
            </VButton>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">Detalle</h3>
        <VTable striped>
          <template #head>
            <tr class="text-xs font-medium uppercase tracking-wide text-muted">
              <th class="px-4 py-2.5 text-left">Producto</th>
              <th class="px-4 py-2.5 text-left">Cant.</th>
              <th class="px-4 py-2.5 text-left">Costo unit.</th>
              <th class="px-4 py-2.5 text-left">Subtotal</th>
            </tr>
          </template>
          <tr v-for="detail in purchase.details" :key="detail.id">
            <td class="px-4 py-2.5 text-foreground">
              {{ detail.product?.name ?? '—' }}
            </td>
            <td class="px-4 py-2.5 tabular-nums">{{ detail.quantity }}</td>
            <td class="px-4 py-2.5 tabular-nums">
              {{ formatCurrency(detail.unitCost) }}
            </td>
            <td class="px-4 py-2.5 tabular-nums">
              {{ formatCurrency(detail.quantity * detail.unitCost) }}
            </td>
          </tr>
        </VTable>
      </section>

      <section class="grid gap-2 rounded-lg bg-surface-muted p-3 sm:grid-cols-2">
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Total compra</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(purchase.totalAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Pagado</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(purchase.paidAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Saldo pendiente</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(purchase.remainingAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Estado de pago</p>
          <VBadge :variant="PAYMENT_STATUS_BADGE[purchase.paymentStatus]">
            {{ PAYMENT_STATUS_LABELS[purchase.paymentStatus] }}
          </VBadge>
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">Pagos registrados</h3>
        <PaymentHistoryList
          v-if="purchase.payments.length > 0"
          :payments="purchase.payments"
          entity-type="purchase"
          :entity-id="purchase.id"
        />
        <p v-else class="text-sm text-muted">Aún no hay pagos registrados.</p>
      </section>
    </div>
  </VModal>

  <FilePreviewModal
    v-if="purchase?.document?.hasFile"
    v-model="isPreviewOpen"
    :url="purchaseDocumentFileUrl(purchase.id)"
    :filename="documentFilename"
  />
</template>
