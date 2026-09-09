<script lang="ts" src="./register-payment-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    size="md"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="flex flex-col gap-4">
      <p class="text-sm text-muted">
        Saldo pendiente:
        <span class="font-semibold tabular-nums text-foreground">
          {{ formatCurrency(remainingAmount) }}
        </span>
      </p>

      <p v-if="formError" class="text-sm text-[var(--color-danger)]">
        {{ formError }}
      </p>

      <VInput
        id="payment-amount"
        v-model="amount"
        label="Monto a pagar"
        type="number"
        name="amount"
        required
        min="0"
        step="0.01"
        :disabled="loading"
        :error="fieldErrors.amount"
      />

      <VInput
        id="payment-concept"
        :model-value="concept"
        label="Concepto"
        name="concept"
        placeholder="Ej. Adelanto de traje..."
        :disabled="loading"
        :error="fieldErrors.concept"
        @update:model-value="onConceptInput"
      />

      <VSelect
        id="payment-method"
        v-model="paymentMethod"
        label="Tipo de pago"
        name="payment_method"
        required
        :options="paymentMethodOptions"
        :disabled="loading"
        :error="fieldErrors.paymentMethod"
      />

      <VInput
        id="payment-date"
        v-model="paymentDate"
        label="Fecha de pago"
        type="date"
        name="payment_date"
        required
        :disabled="loading"
        :error="fieldErrors.paymentDate"
      />

      <VInput
        id="payment-operation-number"
        v-model="operationNumber"
        label="Número de operación"
        name="operation_number"
        placeholder="Opcional para efectivo"
        :disabled="loading"
      />

      <VFileUpload
        id="payment-receipt-file"
        label="Comprobante de pago"
        :file-name="receiptFileLabel"
        :disabled="loading"
        :error="fieldErrors.receiptFile"
        @change="onReceiptFileChange"
      />

      <div v-if="canPreviewReceipt" class="flex justify-end">
        <VButton
          type="button"
          size="sm"
          variant="ghost"
          :disabled="loading"
          @click="isLocalPreviewOpen = true"
        >
          Ver comprobante seleccionado
        </VButton>
      </div>

      <template v-if="enableBilling">
        <label class="flex items-center gap-2 text-sm text-foreground">
          <input
            v-model="emitDocument"
            type="checkbox"
            class="size-4"
            :disabled="loading"
          >
          Emitir comprobante
        </label>

        <template v-if="emitDocument">
          <VSelect
            id="payment-document-kind"
            v-model="documentKind"
            label="Tipo de comprobante"
            name="document_kind"
            required
            :options="enabledBillingOptions"
            :disabled="loading"
            :error="fieldErrors.documentKind"
          />

          <VSelect
            id="payment-condition"
            v-model="paymentCondition"
            label="Condición de pago"
            name="payment_condition"
            required
            :options="paymentConditionOptions"
            :disabled="loading"
          />
        </template>
      </template>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton
          variant="secondary"
          size="sm"
          :disabled="loading"
          @click="emit('update:modelValue', false)"
        >
          Cancelar
        </VButton>
        <VButton
          size="sm"
          :loading="loading"
          :disabled="loading"
          @click="submit"
        >
          Registrar pago
        </VButton>
      </div>
    </template>
  </VModal>

  <FilePreviewModal
    v-model="isLocalPreviewOpen"
    :file="receiptFile"
    :filename="receiptFileLabel || 'comprobante'"
  />
</template>
