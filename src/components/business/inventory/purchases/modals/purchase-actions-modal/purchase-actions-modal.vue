<script lang="ts" src="./purchase-actions-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Gestionar compra"
    size="lg"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-if="purchase" class="flex flex-col gap-5">
      <VAlert v-if="actionError" :message="actionError" />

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
            Estado actual
          </p>
          <VBadge :variant="PURCHASE_STATUS_BADGE[purchase.status]">
            {{ PURCHASE_STATUS_LABELS[purchase.status] }}
          </VBadge>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Estado de pago
          </p>
          <VBadge :variant="PAYMENT_STATUS_BADGE[purchase.paymentStatus]">
            {{ PAYMENT_STATUS_LABELS[purchase.paymentStatus] }}
          </VBadge>
        </div>
      </div>

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">
          Flujo de mercadería
        </h3>
        <div class="flex flex-wrap gap-2">
          <VButton
            v-if="canMarkShipped"
            v-permission="updatePermission"
            size="sm"
            :disabled="isUpdatingStatus"
            @click="openShippedConfirm"
          >
            Marcar como enviada
          </VButton>
          <VButton
            v-if="canReceiveInWarehouse"
            v-permission="updatePermission"
            size="sm"
            :disabled="isUpdatingStatus"
            @click="openWarehouseConfirm"
          >
            Registrar ingreso a almacén
          </VButton>
          <p
            v-if="!canMarkShipped && !canReceiveInWarehouse"
            class="text-sm text-muted"
          >
            No hay transiciones de estado disponibles.
          </p>
        </div>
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
      </section>

      <section
        v-permission="paymentsPermission"
        class="flex flex-col gap-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-foreground">Pagos</h3>
          <VButton
            v-if="canRegisterPayment"
            size="sm"
            @click="openPaymentModal"
          >
            Registrar pago
          </VButton>
        </div>

        <VAlert v-if="paymentError" :message="paymentError" />

        <p
          v-if="!canRegisterPayment && purchase.payments.length === 0"
          class="text-sm text-muted"
        >
          Esta compra ya está completamente pagada.
        </p>

        <PaymentHistoryList
          :payments="purchase.payments"
          entity-type="purchase"
          :entity-id="purchase.id"
        />
      </section>
    </div>

    <VConfirmDialog
      v-model="isShippedConfirmOpen"
      title="Marcar compra como enviada"
      message="La compra pasará a estado «Enviada». ¿Deseas continuar?"
      confirm-label="Marcar como enviada"
      :loading="isUpdatingStatus"
      @confirm="markShipped"
    />

    <VConfirmDialog
      v-model="isWarehouseConfirmOpen"
      title="Registrar ingreso a almacén"
      message="Se generarán los movimientos de entrada y se actualizará el stock. Esta acción no se puede deshacer."
      confirm-label="Confirmar ingreso"
      :loading="isUpdatingStatus"
      @confirm="confirmWarehouseReception"
    >
      <VInput
        id="warehouse-movement-date"
        v-model="movementDate"
        label="Fecha de ingreso"
        type="date"
        name="movement_date"
        required
        class="mt-3"
      />
    </VConfirmDialog>

    <RegisterPaymentModal
      v-model="isPaymentModalOpen"
      :remaining-amount="purchase?.remainingAmount ?? 0"
      :loading="isRegisteringPayment"
      @submit="registerPayment"
    />
  </VModal>
</template>
