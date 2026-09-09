<script lang="ts" src="./payment-history-list.ts"></script>

<template>
  <ul
    v-if="payments.length > 0"
    class="divide-y divide-border-default rounded-lg border border-border-default"
  >
    <li
      v-for="payment in payments"
      :key="payment.id"
      class="flex flex-col gap-2 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="min-w-0">
        <p class="font-medium tabular-nums text-foreground">
          {{ formatCurrency(payment.amount) }}
        </p>
        <p v-if="payment.concept" class="text-sm text-foreground">
          {{ payment.concept }}
        </p>
        <p class="text-muted">
          {{ PAYMENT_METHOD_LABELS[payment.paymentMethod] }}
          · {{ formatDate(payment.paymentDate) }}
          <span v-if="payment.operationNumber">
            · Op. {{ payment.operationNumber }}
          </span>
        </p>
        <p
          v-if="payment.billingFullNumber"
          class="text-xs font-medium text-foreground"
        >
          CPE: {{ payment.billingFullNumber }}
          <span v-if="payment.billingDocumentKind" class="text-muted">
            ({{ payment.billingDocumentKind }})
          </span>
        </p>
        <p v-if="payment.createdByUsername" class="text-xs text-muted">
          Registrado por {{ payment.createdByUsername }}
        </p>
      </div>

      <div class="flex shrink-0 flex-wrap items-center gap-1">
        <VButton
          v-if="payment.hasReceipt && canPreview(payment)"
          variant="ghost"
          size="sm"
          aria-label="Ver comprobante"
          @click="openPreviewFor(payment)"
        >
          Ver
        </VButton>
        <VButton
          v-if="payment.hasReceipt"
          variant="ghost"
          size="sm"
          aria-label="Descargar comprobante"
          @click="downloadReceipt(payment)"
        >
          Descargar
        </VButton>
        <VButton
          v-if="canDelete"
          variant="ghost"
          size="sm"
          class="text-[var(--color-danger)]"
          aria-label="Eliminar pago"
          :disabled="deleting"
          @click="emit('delete', payment.id)"
        >
          <VIcon name="trash" :size="16" />
        </VButton>
      </div>
    </li>
  </ul>

  <FilePreviewModal
    v-model="isPreviewOpen"
    :url="previewUrl"
    :filename="previewFilename"
  />
</template>
